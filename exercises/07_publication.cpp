// C++ Systems Interview Lab: original educational example, MIT license.
#include <atomic>
#include <cassert>
#include <thread>
int main() {
    int payload = 0;
    std::atomic<bool> ready{false};
    std::thread producer([&] {
        payload = 42;
        ready.store(true, std::memory_order_release);
    });
    std::thread consumer([&] {
        while (!ready.load(std::memory_order_acquire)) std::this_thread::yield();
        assert(payload == 42);
    });
    producer.join(); consumer.join();
    // One publication only. Producer never modifies payload after publishing it.
}
