"""Finite {3,6} and {3,7} triangular tilings; a first RC diffusion experiment."""
import argparse
import math


def lattice(q, radius):
    """Return adjacency sets and concentric graph-distance rings, centered at 0."""
    if q not in (6, 7) or radius < 1:
        raise ValueError('q must be 6 or 7 and radius must be positive')
    graph = [set()]
    def node():
        graph.append(set())
        return len(graph) - 1
    def edge(a, b):
        graph[a].add(b)
        graph[b].add(a)
    def cycle(ring):
        for a, b in zip(ring, ring[1:] + ring[:1]):
            edge(a, b)
    ring = [node() for _ in range(q)]
    for v in ring:
        edge(0, v)
    cycle(ring)
    rings = [[0], ring]
    for _ in range(1, radius):
        parents = set(rings[-2])
        shared = [node() for _ in ring]
        outer = []
        for i, v in enumerate(ring):
            # Two lateral neighbors and two shared children; fill the remaining degree.
            private = [node() for _ in range(q - 4 - len(graph[v] & parents))]
            for w in [shared[i-1], *private, shared[i]]:
                edge(v, w)
            outer.extend([*private, shared[i]])
        cycle(outer)
        rings.append(outer)
        ring = outer
    return graph, rings


def diffuse(graph, steps, dt):
    """Euler integration of dV/dt = -L V, with R=C=1 and no external ground leak."""
    if not 0 < dt <= 1 / max(map(len, graph)):
        raise ValueError('dt must be positive and at most 1/max_degree')
    v = [1.0] + [0.0] * (len(graph) - 1)
    for _ in range(steps):
        v = [v[i] + dt * sum(v[j] - v[i] for j in nbrs)
             for i, nbrs in enumerate(graph)]
    return v


def verify():
    for q, expected in [(6, [1, 6, 12, 18, 24]), (7, [1, 7, 21, 56, 147])]:
        graph, rings = lattice(q, 4)
        assert list(map(len, rings)) == expected
        assert all(len(graph[v]) == q for ring in rings[:-1] for v in ring)
        assert all(i in graph[j] for i, nbrs in enumerate(graph) for j in nbrs)
        seen = {0}
        frontier = {0}
        for ring in rings[1:]:
            frontier = set().union(*(graph[v] for v in frontier)) - seen
            assert frontier == set(ring)
            seen |= frontier
        v = diffuse(graph, 100, 0.1)
        assert min(v) >= 0 and math.isclose(sum(v), 1.0, abs_tol=1e-12)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--radius', type=int, choices=range(1, 9), default=3)
    parser.add_argument('--steps', type=int, default=10)
    args = parser.parse_args()
    if args.steps < 0:
        parser.error('--steps must be nonnegative')
    verify()
    print('Self-checks passed. Equal graph radius and per-edge coupling; node counts differ.')
    for q in (6, 7):
        graph, rings = lattice(q, args.radius)
        v = diffuse(graph, args.steps, 0.1)
        print(f'{{3,{q}}}: nodes={len(graph)}, rings={list(map(len, rings))}')
        print(f'  t={args.steps * 0.1:g}, center={v[0]:.6f}, outer voltage sum={sum(v[i] for i in rings[-1]):.6f}, total={sum(v):.6f}')


if __name__ == '__main__':
    main()
