CXX = clang++
CXXFLAGS = -std=c++20 -O3 -mcpu=native -Wall -Wextra -Wpedantic
.PHONY: all
all: build/junqi build/junqi-nnue

build/junqi: src/main.cpp src/opening.hpp src/search.hpp src/position.hpp rules/board.hpp
	mkdir -p build
	$(CXX) $(CXXFLAGS) src/main.cpp -o $@

build/search-check: src/search_check.cpp src/search.hpp src/position.hpp rules/board.hpp
	mkdir -p build
	$(CXX) $(CXXFLAGS) src/search_check.cpp -o $@

build/junqi-lmr: src/main.cpp src/opening.hpp src/search.hpp src/position.hpp rules/board.hpp
	mkdir -p build
	$(CXX) $(CXXFLAGS) -DJUNQI_LMR_TRIAL src/main.cpp -o $@

NN_DEPS = nnue/sample.hpp src/opening.hpp src/position.hpp src/search.hpp rules/board.hpp
build/gen0: nnue/gen0.cpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(CXXFLAGS) nnue/gen0.cpp -o $@

build/junqi-nnue: nnue/engine.cpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(CXXFLAGS) nnue/engine.cpp -o $@

ORACLE_FLAGS = $(CXXFLAGS) -DNDEBUG -flto
build/formation-match: oracle/match.cpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) oracle/match.cpp -o $@

build/formation-parity: nnue/engine.cpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) nnue/engine.cpp -o $@

build/formation-audit: oracle/match.cpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(CXXFLAGS) oracle/match.cpp -o $@

build/formation-tuning: oracle/tuning.cpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_QFILTER_TRIAL oracle/tuning.cpp -o $@

build/open-web: web/engine.cpp nnue/context.hpp upgrade/player.hpp upgrade/search.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(CXXFLAGS) web/engine.cpp -o $@

build/open-trials: upgrade/arena.cpp upgrade/player.hpp upgrade/search.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) upgrade/arena.cpp -o $@

build/deep-teacher: upgrade/deep_teacher.cpp upgrade/player.hpp upgrade/search.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) upgrade/deep_teacher.cpp -o $@

build/open-performance: upgrade/performance.cpp upgrade/player.hpp upgrade/search.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) upgrade/performance.cpp -o $@

build/gen4-teacher: upgrade/deep_teacher.cpp upgrade/player.hpp upgrade/search.hpp nnue/context.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) upgrade/deep_teacher.cpp -o $@

build/gen4-check: nnue/engine.cpp nnue/context.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(CXXFLAGS) nnue/engine.cpp -o $@

build/gen4-arena: upgrade/arena.cpp upgrade/player.hpp upgrade/search.hpp nnue/context.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) upgrade/arena.cpp -o $@

build/fly-smp-profile: upgrade/smp_profile.cpp upgrade/player.hpp upgrade/search.hpp nnue/context.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) upgrade/smp_profile.cpp -o $@

build/fly-matches: flywheel/matches.cpp fast/static_cache.hpp upgrade/player.hpp upgrade/search.hpp nnue/context.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) flywheel/matches.cpp -o $@

build/fast-factory: fast/factory.cpp upgrade/player.hpp upgrade/search.hpp nnue/context.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) fast/factory.cpp -o $@

build/fast-arena: upgrade/arena.cpp upgrade/search.hpp upgrade/player.hpp nnue/context.hpp nnue/network.hpp $(NN_DEPS)
	mkdir -p build
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_FAST_ARENA upgrade/arena.cpp -o $@

GEN6_DEPS = gen6/playing.hpp gen6/network.hpp upgrade/player.hpp upgrade/search.hpp nnue/context.hpp nnue/network.hpp $(NN_DEPS)
build/gen6-arena: upgrade/arena.cpp $(GEN6_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_FAST_ARENA -DJUNQI_GEN6 $< -o $@
build/gen6-web: web/engine.cpp $(GEN6_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN6 $< -o $@
build/gen6-profile: upgrade/smp_profile.cpp $(GEN6_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN6 $< -o $@
build/gen6-matches: flywheel/matches.cpp $(GEN6_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN6 $< -o $@
build/gen6-factory: fast/factory.cpp $(GEN6_DEPS)
	$(CXX) $(ORACLE_FLAGS) $< -o $@
build/gen6-check: gen6/check.cpp $(GEN6_DEPS)
	$(CXX) $(CXXFLAGS) $< -o $@

build/gen6-profile-128: upgrade/smp_profile.cpp $(GEN6_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN6 -DJUNQI_COMPARE_128 $< -o $@

build/gen6-check-128: gen6/check.cpp $(GEN6_DEPS)
	$(CXX) $(CXXFLAGS) -DJUNQI_COMPARE_128 $< -o $@

GEN7_DEPS = gen7/exchange.hpp upgrade/player.hpp upgrade/search.hpp nnue/network.hpp nnue/context.hpp $(NN_DEPS)
build/gen7-arena: upgrade/arena.cpp $(GEN7_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN7 -DJUNQI_FAST_ARENA $< -o $@
build/gen7-profile: upgrade/smp_profile.cpp $(GEN7_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN7 $< -o $@
build/gen7-factory: gen7/factory.cpp $(GEN7_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN7 $< -o $@
GEN7_NET_DEPS = gen7/network.hpp $(GEN7_DEPS)
build/gen7-net-arena: upgrade/arena.cpp $(GEN7_NET_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN7 -DJUNQI_GEN7_NETWORK -DJUNQI_FAST_ARENA $< -o $@
build/gen7-net-profile: upgrade/smp_profile.cpp $(GEN7_NET_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN7 -DJUNQI_GEN7_NETWORK $< -o $@
build/gen7-net-matches: flywheel/matches.cpp $(GEN7_NET_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN7 -DJUNQI_GEN7_NETWORK $< -o $@
build/gen7-net-web: web/engine.cpp $(GEN7_NET_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN7 -DJUNQI_GEN7_NETWORK $< -o $@
build/gen7-net-check: gen7/check.cpp $(GEN7_NET_DEPS)
	$(CXX) $(CXXFLAGS) $< -o $@
build/gen7-exchange-check: gen7/exchange_check.cpp $(GEN7_DEPS)
	$(CXX) $(CXXFLAGS) $< -o $@
GEN7_I_FLAGS = -DJUNQI_GEN7 -DJUNQI_GEN7_NETWORK -DJUNQI_INITIATIVE
GEN7_I_DEPS = gen7/initiative/network.hpp $(GEN7_NET_DEPS)
build/gen7i-check: gen7/check.cpp $(GEN7_I_DEPS)
	$(CXX) $(CXXFLAGS) $(GEN7_I_FLAGS) $< -o $@
build/gen7i-arena: upgrade/arena.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) -DJUNQI_FAST_ARENA $< -o $@
build/gen7i-profile: upgrade/smp_profile.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) $< -o $@
build/gen7i-matches: flywheel/matches.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) $< -o $@
build/gen7i-web: web/engine.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) $< -o $@
build/gen8-search-trial: upgrade/arena.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) -DJUNQI_GEN8_TRIAL -DJUNQI_FAST_ARENA $< -o $@
build/gen8-caps: gen8/caps.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN8_TRIAL $< -o $@
build/gen8-rescore: gen8/rescore.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $< -o $@
build/gen8-replay: gen8/replay.cpp $(NN_DEPS)
	$(CXX) $(CXXFLAGS) $< -o $@
build/gen8-prepare: gen8/prepare.cpp $(GEN7_I_DEPS)
	$(CXX) $(CXXFLAGS) $< -o $@
build/gen8-arena: upgrade/arena.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) -DJUNQI_GEN8_FLAG -DJUNQI_GEN8_TRIAL -DJUNQI_FAST_ARENA $< -o $@
build/gen8f-legacy: upgrade/arena.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) -DJUNQI_GEN8_FLAG -DJUNQI_FAST_ARENA $< -o $@
build/gen8f-profile: upgrade/smp_profile.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) -DJUNQI_GEN8_FLAG $< -o $@
build/gen8f-web: web/engine.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) -DJUNQI_GEN8_FLAG $< -o $@
build/gen8f-matches: flywheel/matches.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) -DJUNQI_GEN8_FLAG $< -o $@
build/gen8-flag-check: gen8/flag_check.cpp $(NN_DEPS)
	$(CXX) $(CXXFLAGS) $< -o $@
build/gen8-corner-check: gen8/corner_check.cpp $(NN_DEPS)
	$(CXX) $(CXXFLAGS) $< -o $@
build/gen8f-rescore: gen8/rescore.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN7_I_FLAGS) -DJUNQI_GEN8_FLAG $< -o $@
build/gen8-holdout: gen8/caps.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) -DJUNQI_GEN8_TRIAL -DJUNQI_GEN8_FLAG $< -o $@
GEN8P_FLAGS = $(GEN7_I_FLAGS) -DJUNQI_GEN8_POSITION -DJUNQI_GEN8_FLAG
GEN8P_DEPS = upgrade/shared_table.hpp gen8/pure/network.hpp gen8/pure/pvs.hpp $(GEN7_I_DEPS)
build/gen8p-check: gen8/pure/check.cpp $(GEN8P_DEPS)
	$(CXX) $(CXXFLAGS) $(GEN8P_FLAGS) $< -o $@
build/gen8p-arena: upgrade/arena.cpp $(GEN8P_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN8P_FLAGS) -DJUNQI_GEN8_TRIAL -DJUNQI_FAST_ARENA $< -o $@
build/gen8p-legacy: upgrade/arena.cpp $(GEN8P_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN8P_FLAGS) -DJUNQI_FAST_ARENA $< -o $@
build/gen8p-profile: upgrade/smp_profile.cpp $(GEN8P_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN8P_FLAGS) $< -o $@
build/gen8p-matches: flywheel/matches.cpp $(GEN8P_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN8P_FLAGS) $< -o $@
build/gen8p-web: web/engine.cpp $(GEN8P_DEPS)
	$(CXX) $(ORACLE_FLAGS) $(GEN8P_FLAGS) $< -o $@

# Independent engine modules for paired SPRT. Freeze the baseline before editing a candidate.
build/sprt: upgrade/sprt.cpp src/opening.hpp src/position.hpp rules/board.hpp
	$(CXX) $(CXXFLAGS) $< -o $@
build/sprt-gen7.dylib: upgrade/sprt_engine.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) -fvisibility=hidden -fvisibility-inlines-hidden -dynamiclib -DSPRT_GEN7 $< -o $@
build/sprt-legacy.dylib: upgrade/sprt_engine.cpp $(GEN7_I_DEPS)
	$(CXX) $(ORACLE_FLAGS) -fvisibility=hidden -fvisibility-inlines-hidden -dynamiclib $< -o $@
build/blunder-probe: upgrade/blunder_probe.cpp $(GEN7_I_DEPS) $(GEN8P_DEPS)
	$(CXX) $(ORACLE_FLAGS) $< -o $@
build/leaf-probe: upgrade/flag_leaf_probe.cpp upgrade/leaf_overlay.py $(GEN8P_DEPS)
	python3 upgrade/leaf_overlay.py
	$(CXX) $(ORACLE_FLAGS) -ivfsoverlay build/kernel-overlay.json $< -o $@
