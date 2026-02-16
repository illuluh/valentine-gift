import './Kaomoji.css'

function Kaomoji({ children }) {
  return (
    <span className="kaomoji-inline">
      {children}
    </span>
  )
}

export default Kaomoji
