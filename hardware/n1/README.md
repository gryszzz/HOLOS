# HOLOS N1 — nonlinear RC cell

Status: ideal behavioral model, not a manufactured device. Run `python hardware/n1/validate.py` with NumPy and SciPy. The two-cell behavioral netlist is `hardware/n1/two_cell.cir`; it has not been executed in SPICE because ngspice is unavailable in the execution environment.

## Physical mapping

Set V0=1 V, R=10 kohm, C=100 nF, tau=RC=1 ms. Normalized state x=V/V0, normalized time t=physical time/tau. Each edge is a 10 kohm resistor. Each vertex has a 100 nF capacitor, 10 kohm leakage resistor, a 60 microamp bias source, a signed input current of 100 microamp per unit input, and an ideal signed cubic current sink I=200 microamp*(V/1 V)^3. Negative state voltage requires appropriate bipolar circuitry or an equivalent reference offset. The ideal behavioral sources do not account for supply power, bandwidth, current limits or parasitics.

## Numerical validation

12 one- and two-cell drive cases with inputs in {-1,0,1}. DOP853 and Radau adaptive solvers agree within 2.401e-11 V at sample times 0.5,1.5,4 ms. Maximum Euler errors against reference across these cases are 15.26, 7.47, 3.70 mV at normalized steps 0.05,0.025,0.0125. This is a convergence check, not physical precision. The physical-unit equations and normalized Euler implementation agree as the step is refined.

For the two linked cells, interaction contrast F(1,1)-F(1,0)-F(0,1)+F(0,0), in volts at each cell, is -0.00929017, -0.04542305, -0.03531837 at 0.5,1.5,4 ms. These are ideal numerical predictions. The contrast is not a multiplication accuracy metric.

For fixed drives, the normalized model is gradient descent on E(x)=0.5 sum_edges (xi-xj)^2 + 0.5 sum_i xi^2 + 0.5 sum_i xi^4 - sum_i (0.6+ui)xi. Its Hessian is the graph Laplacian plus a strictly positive diagonal, making the energy strictly convex and coercive. Thus this ideal continuous model has a unique equilibrium and cannot by itself store multiple persistent attractors at the same fixed drive. A memory experiment needs a different dynamical law.

## Candidate component path

An analog four-quadrant multiplier such as AD633 can form a cubic using two cascaded multiplication stages, followed by gain and a bidirectional current converter. The nominal scale is 10 V per stage, meaning a 1 V input produces only 10 mV cubic-stage output before amplification. The device's specified offsets, noise, supply rails and power overhead may be prohibitive for this experiment; it is a candidate for evaluation, not a recommendation to buy or a validated component design. Reference: https://www.analog.com/en/products/ad633.html . A precision amplifier such as OPA192 is another candidate for buffered sensing and current conversion, subject to stability and output compliance checks: https://www.ti.com/product/OPA192 . No PCB or physical assembly exists.

## Bench gates

1. Independently run the behavioral SPICE model and compare interpolated samples against the reference solver at the four input combinations. Suggested initial error threshold: 1 mV; tighten for the full boundary-computing network (mixing signal can be much smaller).
2. Characterize the nonlinear block standalone over -1 to +1 V: signed current, gain, offset, residual from target cubic, noise spectrum, supply current, bandwidth, and thermal drift. Record raw data and repeat. Use isolated current-limited bench supplies, respect component ratings, and verify compliance.
3. Build a single cell only after checking the component-level schematic and simulator. Compare DC and step responses, probe loading and stability. Measure calibration repeatability, not only nominal response.
4. Couple two verified cells and measure the interaction contrast at the same sample times. Use repeated trials and report confidence intervals. Require agreement within predefined tolerances and compare linear controls.
5. Do not scale to the 29-node network until measured noise and drift are adequate for the actual boundary readout. Include bias and active stages in the energy budget.

No hardware purchased, no measured data, no acceleration claims.
