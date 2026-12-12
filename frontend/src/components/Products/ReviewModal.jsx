import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { createProductReview } from "../../redux/slices/productSlice";

const ReviewModal = ({ isOpen, onClose, productId, productName, orderId, onSubmitSuccess }) => {
  const dispatch = useDispatch();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!comment.trim()) {
      setError("Vui lòng nhập nội dung đánh giá.");
      return;
    }

    if (comment.length > 1000) {
      setError("Nội dung đánh giá không được vượt quá 1000 ký tự.");
      return;
    }

    setLoading(true);
    try {
      const resultAction = await dispatch(
        createProductReview({ productId, rating, comment, orderId })
      );
      if (createProductReview.fulfilled.match(resultAction)) {
        if (onSubmitSuccess) {
          onSubmitSuccess(productId);
        }
        onClose();
      } else {
        setError(resultAction.payload || "Gửi đánh giá thất bại.");
      }
    } catch (err) {
      setError("Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-opacity duration-300">
      <div className="bg-white p-6 sm:p-8 rounded-2xl max-w-lg w-full shadow-2xl relative border border-gray-100 transform scale-100 transition-transform duration-300">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h3 className="text-xl sm:text-2xl font-bold mb-2 text-gray-800">Đánh giá sản phẩm</h3>
        <p className="text-sm text-gray-500 mb-6 font-medium">Sản phẩm: <span className="text-gray-700 font-semibold">{productName}</span></p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Star selector */}
          <div className="flex flex-col items-center justify-center bg-gray-50 py-4 rounded-xl border border-gray-100">
            <span className="text-sm font-semibold text-gray-600 mb-2">Chọn mức độ hài lòng</span>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="focus:outline-none transition transform hover:scale-110"
                >
                  <svg
                    className={`w-10 h-10 ${
                      star <= (hoverRating || rating)
                        ? "text-yellow-400 fill-current"
                        : "text-gray-300"
                    } transition-colors duration-150`}
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                    />
                  </svg>
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-gray-500 mt-2">
              {rating === 5
                ? "Tuyệt vời 😍"
                : rating === 4
                ? "Rất tốt 😊"
                : rating === 3
                ? "Bình thường 🙂"
                : rating === 2
                ? "Không tốt lắm 😐"
                : "Rất tệ 😞"}
            </span>
          </div>

          {/* Comment text area */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-gray-700">Nội dung đánh giá</label>
              <span className="text-xs text-gray-400">{comment.length} / 1000</span>
            </div>
            <textarea
              rows="4"
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, 1000))}
              placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm (hiệu năng, tiết kiệm điện, dịch vụ lắp đặt...)..."
              className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition text-sm resize-none"
            ></textarea>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition text-sm font-semibold disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-yellow-400 text-gray-900 rounded-xl hover:bg-yellow-500 transition text-sm font-semibold shadow-md disabled:opacity-50 flex items-center justify-center min-w-[120px]"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-gray-900" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                "Gửi đánh giá"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;
