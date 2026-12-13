"""LC numerical cross-check and radius-one prototype exports (not bench validated)."""
import argparse
import csv
import json
from pathlib import Path
import numpy as np
from experiment import lattice

C, L, R, I = 100e-9, 10e-3, 10.0, 1e-6


def components(q, radius):
    g, rings = lattice(q, radius)
    edges = [(i, j) for i, ns in enumerate(g) for j in sorted(ns) if i < j]
    grounds = [(i, q-len(ns)) for i, ns in enumerate(g) if len(ns) < q]
    return g, rings, edges, grounds


def compare(q, radius, points=181):
    g, rings, edges, grounds = components(q, radius)
    n = len(g)
    # Independent assembly: stamp each physical capacitor into the nodal matrix.
    cap = np.zeros((n, n))
    for i, j in edges:
        cap[i, i] += C
        cap[j, j] += C
        cap[i, j] -= C
        cap[j, i] -= C
    for i, count in grounds:
        cap[i, i] += count*C
    # Modal method: construct the graph operator directly from adjacency.
    A = np.array([[float(j in ns) for j in range(n)] for ns in g])
    lam, U = np.linalg.eigh(q*np.eye(n)-A)
    assert lam.min() > 0
    src = np.zeros(n)
    src[0] = I
    f = np.geomspace(100, 100000, points)
    rows = []
    for hz in f:
        w = 2*np.pi*hz
        y = 1/(R+1j*w*L)
        M = 1j*w*cap+y*np.eye(n)
        v = np.linalg.solve(M, src)
        modal = U @ ((U.T @ src)/(y+1j*w*C*lam))
        err = np.max(np.abs(v-modal))/max(np.max(np.abs(v)), 1e-30)
        residual = np.max(np.abs(M@v-src))
        rows.append((hz, abs(v[0]), np.angle(v[0], deg=True), abs(v[rings[-1][0]]), err, residual))
    assert max(row[4] for row in rows) < 1e-9
    return rows


def export_prototype(out):
    g, rings, edges, grounds = components(7, 1)
    lines = ['* HOLOS R1: idealized LC research network; no hardware validation', 'Iin 0 n0 AC 1u']
    bom = []
    for i, j in edges:
        name = f'C{i}_{j}'
        lines.append(f'{name} n{i} n{j} 100n')
        bom.append((name, 'capacitor', '100 nF', 1))
    for i, count in grounds:
        name = f'Cg{i}'
        lines.append(f'{name} n{i} 0 {count*100}n')
        bom.append((name, 'parallel capacitors', '100 nF', count))
    for i in range(len(g)):
        lines.extend([f'L{i} n{i} l{i} 10m', f'R{i} l{i} 0 10'])
        bom.extend([(f'L{i}', 'inductor', '10 mH', 1), (f'R{i}', 'resistor', '10 ohm', 1)])
    lines.extend(['.ac dec 100 100 100k', '.print ac vm(n0) vp(n0) vm(n1)', '.end'])
    (out/'r1.cir').write_text('\n'.join(lines)+'\n')
    with (out/'r1_bom.csv').open('w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(['reference','component','value','quantity'])
        writer.writerows(bom)
    return {'nodes': len(g), 'edge_capacitors': len(edges), 'boundary_capacitors_100nF': sum(count for _, count in grounds), 'inductors':len(g),'resistors':len(g)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=Path('validation_outputs'))
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    result = {}
    for q in (6, 7):
        for radius in (1, 3):
            rows = compare(q, radius)
            name = f'q{q}_r{radius}'
            with (args.out/f'{name}.csv').open('w', newline='') as file:
                writer = csv.writer(file)
                writer.writerow(['frequency_hz','center_v','center_phase_deg','boundary_v','relative_solver_error','kcl_residual_a'])
                writer.writerows(rows)
            result[name] = {'points':len(rows),'max_relative_error':max(r[4] for r in rows),'max_kcl_residual_a':max(r[5] for r in rows)}
    result['prototype'] = export_prototype(args.out)
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
