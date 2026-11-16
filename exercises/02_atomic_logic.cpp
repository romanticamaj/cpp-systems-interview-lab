// C++ Systems Interview Lab: original educational example, MIT license.
#include <atomic>
#include <cassert>
int main() {
    std::atomic<int> slots{1};
    // Deterministic simulation of two clients' check-then-act interleaving.
    const bool a_can_take = slots.load() > 0;
    const bool b_can_take = slots.load() > 0;
    if (a_can_take) slots.fetch_sub(1);
    if (b_can_take) slots.fetch_sub(1);
    assert(slots.load() == -1); // no data race, but the invariant is broken

    slots.store(1);
    auto reserve = [&] {
        int expected = slots.load();
        while (expected > 0) {
            if (slots.compare_exchange_weak(expected, expected - 1)) return true;
            // On failure, expected is refreshed; retry the condition as well.
        }
        return false;
    };
    assert(reserve()); assert(!reserve()); assert(slots.load() == 0);
}
