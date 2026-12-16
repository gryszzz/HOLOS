"""Public small-graph control. NetworkX graph atlas (up to seven vertices)."""
import itertools as it
import collections as co
import json
import networkx as nx

def spectrum(A):
    n=len(A)
    P=[[int(i==j) for j in range(n)] for i in range(n)]
    moments=[]
    for _ in range(n):
        P=[[sum(P[i][k]*A[k][j] for k in range(n)) for j in range(n)] for i in range(n)]
        moments.append(sum(P[i][i] for i in range(n)))
    return tuple(moments)

def deck(A,r):
    return tuple(sorted(spectrum([[A[i][j] for j in S] for i in S])
                        for S in it.combinations(range(len(A)),len(A)-r)))

def experiment():
    atlas=nx.graph_atlas_g()
    rows=[]
    for n in range(1,8):
        groups=co.defaultdict(list)
        gs=[g for g in atlas if len(g)==n and nx.is_connected(g)]
        for g in gs:
            A=[[int(g.has_edge(i,j)) for j in range(n)] for i in range(n)]
            groups[spectrum(A)].append((g,A))
        pairs=[]
        for group in groups.values():
            for (g,A),(h,B) in it.combinations(group,2):
                assert not nx.is_isomorphic(g,h)
                pairs.append(dict(graphs=[nx.to_graph6_bytes(q,header=False).decode().strip() for q in [g,h]],
                                  adjacency_moments=spectrum(A),
                                  deletion_deck_equal=deck(A,1)==deck(B,1)))
        rows.append(dict(n=n,connected_graphs=len(gs),cospectral_pairs=len(pairs),pairs=pairs))
    assert [r["connected_graphs"] for r in rows]==[1,1,2,6,21,112,853]
    assert [r["cospectral_pairs"] for r in rows]==[0,0,0,0,0,1,33]
    assert not any(p["deletion_deck_equal"] for r in rows for p in r["pairs"])
    return dict(schema="holos.atlas-control.v1",networkx=nx.__version__,
                scope="connected simple unlabeled graphs through order seven from Graph Atlas; trace powers 1..n determine adjacency characteristic polynomial via Newton identities",rows=rows)

if __name__=="__main__":
    print(json.dumps(experiment(),indent=2))
