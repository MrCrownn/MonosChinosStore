export function SinResultados() {
  return (
    <div className="no-results">
      <div className="icon">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h4>No se encontraron productos</h4>
      <p>Intenta con otra búsqueda o filtro.</p>
    </div>
  );
}
