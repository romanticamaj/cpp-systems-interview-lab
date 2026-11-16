// C++ Systems Interview Lab: original educational example, MIT license.
#include <cassert>
#include <memory>
struct Sensor {
    virtual ~Sensor() = default;
    virtual int read() const = 0;
};
struct FixedSensor final : Sensor {
    int read() const override { return 42; }
};
int sample(const Sensor& sensor) { return sensor.read(); }
int main() {
    std::unique_ptr<Sensor> sensor = std::make_unique<FixedSensor>();
    assert(sample(*sensor) == 42);
    // Destruction through Sensor* invokes the derived destructor correctly.
}
