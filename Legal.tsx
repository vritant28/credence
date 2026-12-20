import { Nav, Footer } from "./Chrome";
export function Legal({ title, items }: { title: string; items: string[] }) {
  return <><Nav /><main><section><div className="mx-auto max-w-2xl space-y-4"><h1 className="h2">{title}</h1><p className="font-semibold">Draft for legal review before launch.</p>{items.map(t => <p key={t}>{t}</p>)}</div></section></main><Footer /></>;
}
