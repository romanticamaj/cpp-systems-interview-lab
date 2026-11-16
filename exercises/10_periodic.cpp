// C++ Systems Interview Lab: original educational example, MIT license.
#include <chrono>
#include <iostream>
#include <thread>
int main() {
    using Clock = std::chrono::steady_clock;
    const auto period = std::chrono::milliseconds(5);
    auto release = Clock::now();
    int deadline_misses = 0;
    for (int i = 0; i < 5; ++i) {
        std::this_thread::sleep_until(release);
        const auto deadline = release + period;
        // Replace this with work whose execution time you can measure.
        std::this_thread::sleep_for(std::chrono::milliseconds(1));
        if (Clock::now() > deadline) ++deadline_misses;
        release += period; // keep a fixed release timeline
    }
    std::cout << "observed deadline misses: " << deadline_misses << '\n';
    // An observation on a desktop OS is not a hard real-time guarantee.
}
