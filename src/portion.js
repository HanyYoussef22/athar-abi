export function portion(plan) {
  if (!plan || plan.day >= plan.days) return null;
  const first = Math.floor((plan.day * 604) / plan.days) + 1;
  const end = Math.floor(((plan.day + 1) * 604) / plan.days);
  const start = plan.next >= first && plan.next <= end ? plan.next : first;
  return { start, end, remaining: end - start + 1 };
}
