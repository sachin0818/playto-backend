from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Count, Q, F, Sum, Case, When, IntegerField
from .models import Post, Comment, Like
from .serializers import PostSerializer, CommentSerializer
from django.contrib.auth.models import User

class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all().order_by('-created_at')
    serializer_class = PostSerializer

    @action(detail=True, methods=['POST'])
    def like(self, request, pk=None):
        post = self.get_object()
        user = request.user
        # prevent double likes
        like, created = Like.objects.get_or_create(user=user, post=post)
        if created:
            return Response({'status': 'liked'})
        return Response({'status': 'already liked'}, status=status.HTTP_400_BAD_REQUEST)

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer

    @action(detail=True, methods=['POST'])
    def like(self, request, pk=None):
        comment = self.get_object()
        user = request.user
        like, created = Like.objects.get_or_create(user=user, comment=comment)
        if created:
            return Response({'status': 'liked'})
        return Response({'status': 'already liked'}, status=status.HTTP_400_BAD_REQUEST)

class LeaderboardViewSet(viewsets.ViewSet):
    def list(self, request):
        last_24h = timezone.now() - timezone.timedelta(hours=24)

        users = User.objects.annotate(
            karma=Sum(
                Case(
                    When(post__like__created_at__gte=last_24h, then=5),
                    When(comment__like__created_at__gte=last_24h, then=1),
                    default=0,
                    output_field=IntegerField()
                )
            )
        ).order_by('-karma')[:5]

        data = [{'username': u.username, 'karma': u.karma or 0} for u in users]
        return Response(data)
class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all().order_by('-created_at').prefetch_related(
        'comments__author',
        'comments__replies__author',
        'like_set',
        'comments__replies__like_set'
    )
    serializer_class = PostSerializer
