// C++ Systems Interview Lab: original educational example, MIT license.
#include <cassert>
#include <mutex>
#include <optional>
#include <vector>
class Stack {
    std::mutex mutex_;
    std::vector<int> data_;
public:
    void push(int value) {
        std::lock_guard<std::mutex> lock(mutex_);
        data_.push_back(value);
    }
    std::optional<int> try_pop() {
        std::lock_guard<std::mutex> lock(mutex_);
        if (data_.empty()) return std::nullopt;
        const int value = data_.back();
        data_.pop_back();
        return value; // no reference escapes the lock
    }
};
int main() {
    Stack stack; assert(!stack.try_pop());
    stack.push(1); stack.push(2);
    assert(stack.try_pop() == 2); assert(stack.try_pop() == 1);
    assert(!stack.try_pop());
}
