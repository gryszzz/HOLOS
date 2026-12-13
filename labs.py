"""Starter labs: grounded spectra, waves, boundary sensing, audio and LC netlists."""
import argparse
from pathlib import Path
import wave
import numpy as np
from experiment import lattice, diffuse


def operator(graph, q):
    # Missing neighbors are fixed to zero (Dirichlet boundary).
    A = np.zeros((len(graph), len(graph)))
    for i, ns in enumerate(graph):
        A[i, list(ns)] = 1
    return q * np.eye(len(graph)) - A


def spectral(L):
    lam, U = np.linalg.eigh(L)
    assert np.all(lam > 0)
    assert np.allclose(L @ U, U * lam)
    return lam, U


def wave_lab(lam, U, t):
    # u(0)=unit displacement at center, u'(0)=0; u''=-L u.
    w = np.sqrt(lam)
    a = U[0, :]
    u = U @ (a * np.cos(w*t))
    v = U @ (-a*w*np.sin(w*t))
    energy = (v@v + np.sum(lam*(U.T@u)**2))/2
    assert np.isclose(energy, np.sum(lam*a*a)/2)
    return u, energy


def inverse_lab(L, rings, seed=42):
    # Static equation L x = s. Exactly one unit source at an interior vertex.
    boundary = rings[-1]
    interior = [i for ring in rings[:-1] for i in ring]
    G = np.linalg.solve(L, np.eye(len(L)))
    H = G[np.ix_(boundary, interior)]
    rng = np.random.default_rng(seed)
    errors = []
    for noise in (0., .01, .05):
        hits = 0
        for k in range(len(interior)):
            y = H[:, k] + rng.normal(0, noise*np.linalg.norm(H[:,k])/np.sqrt(len(boundary)), len(boundary))
            pred = np.argmin(np.linalg.norm(H-y[:, None], axis=0))
            hits += int(pred == k)
        errors.append(hits/len(interior))
    # Rank is relevant to arbitrary (not necessarily sparse) sources.
    return errors, np.linalg.matrix_rank(H), len(interior), len(boundary)


def audio(lam, U, out, name):
    # Modal resonator: center impulse velocity, same center pickup.
    rate = 16000
    t = np.arange(rate*2)/rate
    f = 180*np.sqrt(lam)
    h = ((U[0,:]**2 / (2*np.pi*f))[:,None]*np.sin(2*np.pi*f[:,None]*t)*np.exp(-3*t)).sum(axis=0)
    h /= max(np.max(np.abs(h)), 1e-12)
    with wave.open(str(out/f'{name}.wav'), 'wb') as file:
        file.setparams((1, 2, rate, len(t), 'NONE', 'not compressed'))
        file.writeframes((h*28000).astype('<i2').tobytes())


def netlist(graph, q, out, name):
    # Ideal 100 nF edge/ground capacitors, 10 mH shunt inductors.
    # Series loss added to inductors; AC only, not a hardware-validated design.
    lines = ['* Grounded triangular lattice; illustrative AC model', 'Iin 0 n0 AC 1u']
    for i, ns in enumerate(graph):
        for j in sorted(ns):
            if i < j:
                lines.append(f'C{i}_{j} n{i} n{j} 100n')
        if q > len(ns):
            lines.append(f'Cg{i} n{i} 0 {(q-len(ns))*100}n')
        lines += [f'L{i} n{i} l{i} 10m', f'R{i} l{i} 0 10']
    lines += ['.ac dec 100 100 100k', '.print ac vm(n0)', '.end']
    (out/f'{name}.cir').write_text('\n'.join(lines)+'\n')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out', type=Path, default=Path('lab_outputs'))
    args = p.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    for q in (6, 7):
        graph, rings = lattice(q, 3)
        expected = [1,6,12,18] if q==6 else [1,7,21,56]
        assert list(map(len,rings)) == expected
        volts = diffuse(graph, 10, .1)
        assert np.isclose(sum(volts),1)
        L = operator(graph,q)
        lam,U = spectral(L)
        u,E = wave_lab(lam,U,1.)
        acc,rank,n,m = inverse_lab(L,rings)
        assert acc[0] == 1
        name = 'flat' if q==6 else 'hyperbolic'
        audio(lam,U,args.out,name)
        netlist(graph,q,args.out,name)
        f = 1/(2*np.pi*np.sqrt(1e-2*1e-7*lam))
        print(f'{name}: {len(graph)} nodes; RC outer fraction={sum(volts[i] for i in rings[-1]):.6f}')
        print(f'  eigenvalues {lam[0]:.6f}..{lam[-1]:.6f}; ideal LC frequencies {min(f):.1f}..{max(f):.1f} Hz')
        print(f'  wave energy={E:.6f}; boundary rank={rank}/{n} sources, {m} sensors')
        print(f'  single-source accuracy at relative noise 0, 1%, 5%: {acc}')
    print('Checks passed; WAV and unvalidated SPICE files written.')


if __name__ == '__main__':
    main()
