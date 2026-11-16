// C++ Systems Interview Lab: original educational example, MIT license.
#include <cassert>
#include <thread>
int main() {
    int result = 0;
    std::thread worker([&result] { result = 42; });
    // result is still alive. Do not read it concurrently here.
    worker.join(); // worker completion synchronizes with successful join
    assert(result == 42);
}
