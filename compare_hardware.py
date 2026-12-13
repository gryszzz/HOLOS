"""Compare paired measured end-to-end runs. CSV energy is measured, not estimated."""
import argparse
import csv
import json
import numpy as np


def load(path):
    rows = {}
    with open(path, newline='') as file:
        for r in csv.DictReader(file):
            key = r['frame_id']
            if not key or key in rows or not r['expected'] or not r['predicted']:
                raise ValueError('Missing or duplicate frame identifier or label')
            latency, energy = float(r['latency_us']), float(r['energy_uj'])
            if not np.isfinite([latency, energy]).all() or latency <= 0 or energy <= 0:
                raise ValueError('Latency and energy must be finite and positive')
            rows[key] = (r['expected'], r['predicted'], latency, energy)
    if not rows:
        raise ValueError('No measurement rows')
    return rows


def compare(baseline, prototype):
    if baseline.keys() != prototype.keys():
        raise ValueError('Both runs must contain the same frame identifiers')
    keys = sorted(baseline)
    if any(baseline[k][0] != prototype[k][0] for k in keys):
        raise ValueError('Expected labels differ')
    def metrics(rows):
        a = np.array([[rows[k][0] == rows[k][1], rows[k][2], rows[k][3]] for k in keys])
        return dict(accuracy=float(a[:,0].mean()), median_latency_us=float(np.median(a[:,1])), p95_latency_us=float(np.percentile(a[:,1],95)), mean_energy_uj=float(a[:,2].mean()))
    b,p = metrics(baseline),metrics(prototype)
    return {'frames':len(keys),'baseline':b,'prototype':p,'accuracy_delta_percentage_points':100*(p['accuracy']-b['accuracy']),'median_latency_ratio_baseline_over_prototype':b['median_latency_us']/p['median_latency_us'],'mean_energy_ratio_baseline_over_prototype':b['mean_energy_uj']/p['mean_energy_uj']}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline')
    parser.add_argument('prototype')
    args=parser.parse_args()
    print(json.dumps(compare(load(args.baseline),load(args.prototype)),indent=2))


if __name__ == '__main__':
    main()
