structure Maze where
  parent : Nat → Nat
  depth : Nat → Nat
  root : depth 0 = 0
  lower : ∀ v, v ≠ 0 → depth v = depth (parent v) + 1

namespace Maze
variable {m : Maze} {v w : Nat} {xs : List Nat}

def Edge (m : Maze) (v w : Nat) : Prop :=
  (v ≠ 0 ∧ m.parent v = w) ∨ (w ≠ 0 ∧ m.parent w = v)

-- The list includes both endpoints. No vertex can occur twice.
inductive Path (m : Maze) : Nat → List Nat → Prop
  | exit : Path m 0 [0]
  | step {v w xs} : m.Edge v w → Path m w xs → v ∉ xs → Path m v (v :: xs)

theorem headMem (h : m.Path v xs) : v ∈ xs := by
  cases h <;> simp

theorem descends (e : m.Edge v w) (h : m.Path w xs) (fresh : v ∉ xs) :
    m.parent v = w := by
  induction h generalizing v with
  | exit =>
    rcases e with a | b
    · exact a.2
    · exact False.elim (b.1 rfl)
  | @step a b ys edge tail rest ih =>
    rcases e with left | right
    · exact left.2
    · have eq := (right.2.symm.trans (ih edge rest))
      exact False.elim (fresh (by rw [eq]; exact List.mem_cons_of_mem _ (headMem tail)))

theorem exitMem (h : m.Path v xs) : 0 ∈ xs := by
  induction h with
  | exit => simp
  | step _ _ _ ih => exact List.mem_cons_of_mem _ ih

theorem unique (h : m.Path v xs) : ∀ ys, m.Path v ys → xs = ys := by
  induction h with
  | exit =>
    intro ys other
    cases other with
    | exit => rfl
    | step _ t f => exact False.elim (f (exitMem t))
  | step e t f ih =>
    intro ys other
    cases other with
    | exit => exact False.elim (f (exitMem t))
    | step e' t' f' =>
      have eq := (descends e t f).symm.trans (descends e' t' f')
      subst_vars
      exact congrArg _ (ih _ t')

theorem reachable (m : Maze) (v : Nat) :
    ∃ xs, m.Path v xs ∧ ∀ a ∈ xs, m.depth a ≤ m.depth v := by
  by_cases z : v = 0
  · subst v
    exact ⟨[0], .exit, by simp⟩
  have d := m.lower v z
  obtain ⟨xs,h,bound⟩ := reachable m (m.parent v)
  have fresh : v ∉ xs := by
    intro hv
    have := bound v hv
    omega
  refine ⟨v :: xs, .step (Or.inl ⟨z,rfl⟩) h fresh, ?_⟩
  intro a ha
  rcases List.mem_cons.mp ha with rfl | ha
  · exact Nat.le_refl _
  · have := bound a ha
    omega
termination_by m.depth v
decreasing_by omega
end Maze
