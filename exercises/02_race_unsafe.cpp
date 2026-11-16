// C++ Systems Interview Lab: original educational example, MIT license.
// INTENTIONALLY UNDEFINED BEHAVIOR. Compile only in the normal verify script.
// For a diagnostic experiment, run with a supported ThreadSanitizer toolchain.
#include <iostream>
#include <thread>
int main() {
    int count = 0;
    auto increment = [&] { for (int i = 0; i < 100000; ++i) ++count; };
    std::thread a(increment), b(increment);
    a.join(); b.join();
    std::cout << count << '\n'; // no valid expected result: the program has a data race
}
