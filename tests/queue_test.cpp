#include "../exercises/bounded_queue.hpp"
#include <algorithm>
#include <cassert>
#include <chrono>
#include <future>
#include <iostream>
#include <stdexcept>
#include <thread>
#include <vector>
using namespace std::chrono_literals;
int main() {
    bool rejected = false;
    try { BoundedQueue q(0); } catch (const std::invalid_argument&) { rejected = true; }
    assert(rejected);
    {
        BoundedQueue q(2);
        assert(!q.try_pop());
        assert(q.try_push(10)); assert(q.try_push(20)); assert(!q.try_push(30));
        q.close(); q.close();
        assert(!q.push(40)); assert(!q.try_push(40));
        assert(q.pop() == 10); assert(q.pop() == 20); assert(!q.pop());
    }
    {
        BoundedQueue q(1);
        auto reader = std::async(std::launch::async, [&] { return q.pop(); });
        assert(reader.wait_for(30ms) == std::future_status::timeout);
        q.close();
        assert(reader.wait_for(2s) == std::future_status::ready);
        assert(!reader.get());
    }
    {
        BoundedQueue q(1); assert(q.push(1));
        auto writer = std::async(std::launch::async, [&] { return q.push(2); });
        assert(writer.wait_for(30ms) == std::future_status::timeout);
        q.close();
        assert(writer.wait_for(2s) == std::future_status::ready);
        assert(!writer.get()); assert(q.pop() == 1); assert(!q.pop());
    }
    {
        BoundedQueue q(1);
        auto reader = std::async(std::launch::async, [&] { return q.pop(); });
        assert(q.push(9)); assert(reader.get() == 9);
        assert(q.push(10));
        auto writer = std::async(std::launch::async, [&] { return q.push(11); });
        assert(q.pop() == 10); assert(writer.get()); assert(q.pop() == 11);
        q.close();
    }
    {
        BoundedQueue q(1);
        std::vector<std::future<std::optional<int>>> readers;
        for (int i = 0; i < 4; ++i)
            readers.push_back(std::async(std::launch::async, [&] { return q.pop(); }));
        for (auto& f : readers) assert(f.wait_for(30ms) == std::future_status::timeout);
        q.close();
        for (auto& f : readers) {
            assert(f.wait_for(2s) == std::future_status::ready);
            assert(!f.get());
        }
    }
    {
        BoundedQueue q(1); assert(q.push(1));
        std::vector<std::future<bool>> writers;
        for (int i = 0; i < 4; ++i)
            writers.push_back(std::async(std::launch::async, [&] { return q.push(2); }));
        for (auto& f : writers) assert(f.wait_for(30ms) == std::future_status::timeout);
        q.close();
        for (auto& f : writers) {
            assert(f.wait_for(2s) == std::future_status::ready);
            assert(!f.get());
        }
        assert(q.pop() == 1); assert(!q.pop());
    }
    {
        BoundedQueue q(7);
        std::vector<int> received[3];
        std::vector<std::thread> consumers, producers;
        for (int c = 0; c < 3; ++c) consumers.emplace_back([&, c] {
            while (auto value = q.pop()) received[c].push_back(*value);
        });
        for (int p = 0; p < 4; ++p) producers.emplace_back([&, p] {
            for (int i = 0; i < 1000; ++i) assert(q.push(p * 1000 + i));
        });
        for (auto& t : producers) t.join();
        q.close();
        for (auto& t : consumers) t.join();
        std::vector<int> all;
        for (auto& part : received) all.insert(all.end(), part.begin(), part.end());
        std::sort(all.begin(), all.end());
        assert(all.size() == 4000);
        for (int i = 0; i < 4000; ++i) assert(all[i] == i);
    }
    std::cout << "queue: capacity, FIFO, close, wakeups, 4000 unique deliveries passed\n";
}
