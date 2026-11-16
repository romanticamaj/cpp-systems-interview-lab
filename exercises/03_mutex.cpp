// C++ Systems Interview Lab: original educational example, MIT license.
#include <cassert>
#include <mutex>
#include <thread>
int main() {
    int count = 0;
    std::mutex mutex;
    auto increment = [&] {
        for (int i = 0; i < 10000; ++i) {
            std::lock_guard<std::mutex> lock(mutex);
            ++count; // every conflicting access uses the same mutex
        } // lock destroyed; mutex unlocked
    };
    std::thread a(increment), b(increment);
    a.join(); b.join();
    assert(count == 20000);
}
