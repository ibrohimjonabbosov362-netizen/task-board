import Logo from './Logo'

export default function AuthLayout({ children }) {
  return (
    <div className="split">
      <aside className="hero">
        <div className="brand"><Logo />Task Board</div>
        <h2>Vazifalar tartibda bo‘lsa, ish ham yengil.</h2>
        <p>Ustunlarga bo‘ling, kartochkani tortib o‘tkazing, jamoa bilan birga bajaring.</p>
        <div className="mini" aria-hidden="true">
          {[3, 2, 1].map((n) => <div className="mc" key={n}>{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>)}
        </div>
      </aside>
      <main className="pane">{children}</main>
    </div>
  )
}
