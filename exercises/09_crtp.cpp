// C++ Systems Interview Lab: original educational example, MIT license.
#include <cassert>
template<class Derived>
class Sensor {
protected:
    Sensor() = default; // construct only as part of a derived object
    ~Sensor() = default; // this is not a polymorphic ownership interface
public:
    int read() const { return static_cast<const Derived&>(*this).read_impl(); }
};
class FixedSensor : public Sensor<FixedSensor> {
public:
    int read_impl() const { return 42; }
};
template<class S> int sample(const S& sensor) { return sensor.read(); }
int main() { FixedSensor sensor; assert(sample(sensor) == 42); }
