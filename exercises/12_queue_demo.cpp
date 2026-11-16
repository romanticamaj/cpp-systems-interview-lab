// C++ Systems Interview Lab: original educational example, MIT license.
#include "bounded_queue.hpp"
#include <cassert>
#include <thread>
int main() {
    BoundedQueue queue(4);
    int sum = 0;
    std::thread consumer([&] { while (auto value = queue.pop()) sum += *value; });
    for (int i = 1; i <= 100; ++i) assert(queue.push(i));
    queue.close();
    consumer.join(); // queue stays alive until consumer has exited
    assert(sum == 5050);
}
