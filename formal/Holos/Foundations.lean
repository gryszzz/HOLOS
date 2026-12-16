import Lean

namespace Holos

/-- Observations agree with a model up to one unknown offset and bounded error.
All quantities are integers in a common exact scale. -/
def Compatible {M U : Type} (shape : M → U → Int) (obs : U → Int)
    (eps : Int) (m : M) : Prop :=
  ∃ c : Int, ∀ u : U,
    -eps ≤ obs u - (shape m u + c) ∧
    obs u - (shape m u + c) ≤ eps

/-- Anchoring removes an arbitrary common offset. -/
theorem anchored_discrepancy_le {M U : Type}
    (shape : M → U → Int) (obs : U → Int) (eps : Int)
    (f g : M) (o u : U)
    (hf : Compatible shape obs eps f) (hg : Compatible shape obs eps g) :
    -(4 * eps) ≤ (shape f u - shape f o) - (shape g u - shape g o) ∧
    (shape f u - shape f o) - (shape g u - shape g o) ≤ 4 * eps := by
  obtain ⟨cf, hf⟩ := hf
  obtain ⟨cg, hg⟩ := hg
  have ⟨hfu1, hfu2⟩ := hf u
  have ⟨hfo1, hfo2⟩ := hf o
  have ⟨hgu1, hgu2⟩ := hg u
  have ⟨hgo1, hgo2⟩ := hg o
  constructor <;> omega

/-- A sufficient identifiability certificate: every distinct pair of models
has some anchored discrepancy strictly greater than four error radii.
The model type may already be a quotient by observational equivalence. -/
theorem unique_compatible {M U : Type}
    (shape : M → U → Int) (obs : U → Int) (eps : Int) (o : U)
    (separation : ∀ f g : M, f ≠ g → ∃ u : U,
      (shape f u - shape f o) - (shape g u - shape g o) < -(4 * eps) ∨
      4 * eps < (shape f u - shape f o) - (shape g u - shape g o))
    (f g : M) (hf : Compatible shape obs eps f) (hg : Compatible shape obs eps g) :
    f = g := by
  by_cases h : f = g
  · exact h
  · obtain ⟨u, hs⟩ := separation f g h
    obtain ⟨hl, hu⟩ := anchored_discrepancy_le shape obs eps f g o u hf hg
    rcases hs with hs | hs <;> omega

/-- A strict half-unit interval cannot contain two integers.
Multiplying by a positive denominator keeps the statement integral. -/
theorem strict_half_unique (d t x y : Int) (hd : 0 < d)
    (hx : -d < 2 * (d * x + t) ∧ 2 * (d * x + t) < d)
    (hy : -d < 2 * (d * y + t) ∧ 2 * (d * y + t) < d) :
    x = y := by
  by_cases h : x = y
  · exact h
  · by_cases hxy : x < y
    · have hstep : x + 1 ≤ y := by omega
      have hm := Int.mul_le_mul_of_nonneg_left hstep (show 0 ≤ d by omega)
      rw [Int.mul_add, Int.mul_one] at hm
      omega
    · have hstep : y + 1 ≤ x := by omega
      have hm := Int.mul_le_mul_of_nonneg_left hstep (show 0 ≤ d by omega)
      rw [Int.mul_add, Int.mul_one] at hm
      omega

/-- Local uniqueness given a fixed suffix implies global uniqueness on
the finite range. Values outside that range are deliberately not identified. -/
theorem descending_unique (x y : Nat → Int) (n : Nat)
    (step : ∀ i, i < n → (∀ j, i < j → j < n → x j = y j) → x i = y i) :
    ∀ i, i < n → x i = y i := by
  induction n with
  | zero =>
    intro i hi
    omega
  | succ n ih =>
    have hlast : x n = y n := step n (by omega) (by
      intro j hj hn
      omega)
    have hprev : ∀ i, i < n → x i = y i := by
      apply ih
      intro i hi htail
      apply step i (by omega)
      intro j hij hj
      by_cases hjn : j < n
      · exact htail j hij hjn
      · have heq : j = n := by omega
        rw [heq]
        exact hlast
    intro i hi
    by_cases hin : i < n
    · exact hprev i hin
    · have heq : i = n := by omega
      rw [heq]
      exact hlast

/-- Abstract triangular uniqueness with exact common denominators.
The tail function represents the offset and already determined suffix.
This proves uniqueness, not the existence of a nearest-plane solution. -/
theorem triangular_unique (n : Nat) (d : Nat → Int)
    (tail : Nat → (Nat → Int) → Int) (x y : Nat → Int)
    (positive : ∀ i, i < n → 0 < d i)
    (tail_congr : ∀ i, i < n →
      (∀ j, i < j → j < n → x j = y j) → tail i x = tail i y)
    (hx : ∀ i, i < n →
      -(d i) < 2 * (d i * x i + tail i x) ∧
      2 * (d i * x i + tail i x) < d i)
    (hy : ∀ i, i < n →
      -(d i) < 2 * (d i * y i + tail i y) ∧
      2 * (d i * y i + tail i y) < d i) :
    ∀ i, i < n → x i = y i := by
  apply descending_unique x y n
  intro i hi htail
  have ht := tail_congr i hi htail
  have hyi := hy i hi
  rw [← ht] at hyi
  exact strict_half_unique (d i) (tail i x) (x i) (y i)
    (positive i hi) (hx i hi) hyi

/-- At exactly four error radii the sufficient condition is not strict enough:
two distinct shapes are consistent with the same observed vector. -/
def boundaryShape (m u : Bool) : Int := if m && u then 4 else 0
def boundaryObs (u : Bool) : Int := if u then 1 else -1

theorem strict_boundary_example :
    Compatible boundaryShape boundaryObs 1 false ∧
    Compatible boundaryShape boundaryObs 1 true ∧
    boundaryShape true true - boundaryShape true false -
      (boundaryShape false true - boundaryShape false false) = 4 := by
  constructor
  · refine ⟨0, ?_⟩
    intro u
    cases u <;> decide
  constructor
  · refine ⟨-2, ?_⟩
    intro u
    cases u <;> decide
  · decide

#print axioms anchored_discrepancy_le
#print axioms unique_compatible
#print axioms strict_half_unique
#print axioms descending_unique
#print axioms triangular_unique
#print axioms strict_boundary_example

end Holos
