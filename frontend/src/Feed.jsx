import React, { useEffect, useState } from "react";
import axios from "axios";

// Helper to render nested comments recursively
function Comment({ comment, onLikeComment }) {
  return (
    <div className="border-l-2 border-gray-300 pl-4 mt-2">
      <div className="flex justify-between items-center">
        <span className="font-bold">{comment.author_username}</span>
        <span className="text-gray-500 text-sm">Likes: {comment.like_count}</span>
      </div>
      <p>{comment.content}</p>
      <button
        className="text-blue-500 text-sm mt-1"
        onClick={() => onLikeComment(comment.id)}
      >
        Like
      </button>
      {comment.replies && comment.replies.length > 0 && (
        <div className="ml-4">
          {comment.replies.map((reply) => (
            <Comment key={reply.id} comment={reply} onLikeComment={onLikeComment} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Feed() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:8000/api/posts/").then((res) => setPosts(res.data));
  }, []);

  const handleLikePost = (postId) => {
    axios.post(`http://localhost:8000/api/posts/${postId}/like/`).then(() => {
      setPosts(
        posts.map((p) =>
          p.id === postId ? { ...p, like_count: p.like_count + 1 } : p
        )
      );
    });
  };

  const handleLikeComment = (commentId) => {
    axios.post(`http://localhost:8000/api/comments/${commentId}/like/`).then(() => {
      setPosts(
        posts.map((p) => ({
          ...p,
          comments: updateCommentLikes(p.comments, commentId),
        }))
      );
    });
  };

  const updateCommentLikes = (comments, id) => {
    return comments.map((c) => {
      if (c.id === id) return { ...c, like_count: c.like_count + 1 };
      if (c.replies && c.replies.length > 0) {
        return { ...c, replies: updateCommentLikes(c.replies, id) };
      }
      return c;
    });
  };

  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <div key={post.id} className="bg-white p-4 rounded shadow">
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold">{post.author_username}</span>
            <span className="text-gray-500 text-sm">Likes: {post.like_count}</span>
          </div>
          <p>{post.content}</p>
          <button
            className="text-blue-500 mt-2"
            onClick={() => handleLikePost(post.id)}
          >
            Like
          </button>

          <div className="mt-4">
            {post.comments.map((comment) => (
              <Comment
                key={comment.id}
                comment={comment}
                onLikeComment={handleLikeComment}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
