// C++ Systems Interview Lab: original educational example, MIT license.
#include <cassert>
#include <condition_variable>
#include <mutex>
#include <thread>
int main() {
    std::mutex mutex;
    std::condition_variable cv;
    bool ready = false;
    int payload = 0;
    std::thread consumer([&] {
        std::unique_lock<std::mutex> lock(mutex);
        cv.wait(lock, [&] { return ready; });
        // wait releases the mutex while blocked, and reacquires before returning.
        assert(payload == 42); // predicate and payload both protected by mutex
    });
    {
        std::lock_guard<std::mutex> lock(mutex);
        payload = 42;
        ready = true;
    }
    cv.notify_one(); // state persists even if consumer has not started waiting
    consumer.join();
}
