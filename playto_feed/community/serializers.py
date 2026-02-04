from rest_framework import serializers
from .models import Post, Comment, Like
from django.contrib.auth.models import User

class RecursiveField(serializers.Serializer):
    """Serialize nested comments recursively"""
    def to_representation(self, value):
        serializer = self.parent.parent.__class__(value, context=self.context)
        return serializer.data

class CommentSerializer(serializers.ModelSerializer):
    replies = RecursiveField(many=True, read_only=True)
    author_username = serializers.CharField(source='author.username', read_only=True)
    like_count = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'author_username', 'content', 'created_at', 'replies', 'like_count']

    def get_like_count(self, obj):
        return obj.like_set.count()

class PostSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source='author.username', read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    like_count = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = ['id', 'author_username', 'content', 'created_at', 'comments', 'like_count']

    def get_like_count(self, obj):
        return obj.like_set.count()
