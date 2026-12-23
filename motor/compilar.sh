#!/bin/sh
# Compila el motor del modo avanzado para Android (ARM de 64 bits).
# Necesita cmake, ninja, "pip install ziglang" y el código de llama.cpp en la carpeta llama.cpp (https://github.com/ggml-org/llama.cpp).
set -e
cd "$(dirname "$0")"; A=$PWD; Z=$(python3 -c "import ziglang,os;print(os.path.dirname(ziglang.__file__)+'/zig')")
for v in "i8:generic+v8_2a+dotprod+fullfp16+i8mm" "dot:generic+v8_2a+dotprod+fullfp16" "base:generic"; do n=${v%%:*}; c=${v#*:}; W=$A/w_$n; mkdir -p $W
for t in "zcc:cc -target aarch64-linux-musl -mcpu=$c" "zcxx:c++ -target aarch64-linux-musl -mcpu=$c" "zar:ar" "zranlib:ranlib"; do printf '#!/bin/sh\nexec %s %s "$@"\n' "$Z" "${t#*:}" > $W/${t%%:*}; chmod +x $W/${t%%:*}; done
cmake -G Ninja -B b_$n -DCMAKE_SYSTEM_NAME=Linux -DCMAKE_SYSTEM_PROCESSOR=aarch64 -DCMAKE_C_COMPILER=$W/zcc -DCMAKE_CXX_COMPILER=$W/zcxx -DCMAKE_AR=$W/zar -DCMAKE_RANLIB=$W/zranlib -DCMAKE_BUILD_TYPE=Release -DCMAKE_EXE_LINKER_FLAGS="-static -s -Wl,-z,stack-size=8388608" .
ninja -C b_$n motor; mkdir -p ../android/lib/arm64-v8a; cp b_$n/motor ../android/lib/arm64-v8a/libmotor_$n.so; done
