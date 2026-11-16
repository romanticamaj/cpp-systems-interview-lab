// C++ Systems Interview Lab: original educational example, MIT license.
#include <cassert>
#include <mutex>
#include <thread>
struct Account { std::mutex mutex; int balance = 100; };
bool transfer(Account& from, Account& to, int amount) {
    if (amount <= 0) return false;
    if (&from == &to) return true; // never lock the same nonrecursive mutex twice
    std::scoped_lock lock(from.mutex, to.mutex); // C++17 deadlock avoidance
    if (from.balance < amount) return false;
    from.balance -= amount;
    to.balance += amount;
    return true;
}
int main() {
    Account a, b;
    std::thread t1([&] { for (int i = 0; i < 100; ++i) transfer(a, b, 1); });
    std::thread t2([&] { for (int i = 0; i < 100; ++i) transfer(b, a, 1); });
    t1.join(); t2.join();
    assert(a.balance >= 0 && b.balance >= 0);
    assert(a.balance + b.balance == 200);
}
