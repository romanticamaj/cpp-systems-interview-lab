// C++ Systems Interview Lab: original educational example, MIT license.
#pragma once
#include <condition_variable>
#include <cstddef>
#include <mutex>
#include <optional>
#include <stdexcept>
#include <vector>

// Original teaching implementation for int, C++17. Not a hard real-time queue.
// Contract: close rejects new pushes, permits draining, wakes all waiters.
// Owner MUST close and join all accessing threads before destroying this object.
class BoundedQueue {
    std::vector<int> buffer_;
    std::size_t head_ = 0, tail_ = 0, size_ = 0;
    bool closed_ = false;
    std::mutex mutex_;
    std::condition_variable not_empty_, not_full_;
public:
    explicit BoundedQueue(std::size_t capacity) : buffer_(capacity) {
        if (capacity == 0) throw std::invalid_argument("capacity must be positive");
    }
    BoundedQueue(const BoundedQueue&) = delete;
    BoundedQueue& operator=(const BoundedQueue&) = delete;

    bool push(int value) {
        std::unique_lock<std::mutex> lock(mutex_);
        not_full_.wait(lock, [&] { return closed_ || size_ < buffer_.size(); });
        if (closed_) return false;
        buffer_[tail_] = value;
        tail_ = (tail_ + 1) % buffer_.size();
        ++size_;
        lock.unlock();
        not_empty_.notify_one();
        return true;
    }
    std::optional<int> pop() {
        std::unique_lock<std::mutex> lock(mutex_);
        not_empty_.wait(lock, [&] { return closed_ || size_ > 0; });
        if (size_ == 0) return std::nullopt; // closed AND drained
        const int value = buffer_[head_];
        head_ = (head_ + 1) % buffer_.size();
        --size_;
        lock.unlock();
        not_full_.notify_one();
        return value;
    }
    bool try_push(int value) {
        std::unique_lock<std::mutex> lock(mutex_);
        if (closed_ || size_ == buffer_.size()) return false;
        buffer_[tail_] = value;
        tail_ = (tail_ + 1) % buffer_.size();
        ++size_;
        lock.unlock();
        not_empty_.notify_one();
        return true;
    }
    std::optional<int> try_pop() {
        std::unique_lock<std::mutex> lock(mutex_);
        if (size_ == 0) return std::nullopt;
        const int value = buffer_[head_];
        head_ = (head_ + 1) % buffer_.size();
        --size_;
        lock.unlock();
        not_full_.notify_one();
        return value;
    }
    void close() {
        {
            std::lock_guard<std::mutex> lock(mutex_);
            closed_ = true;
        }
        not_empty_.notify_all();
        not_full_.notify_all();
    }
};
