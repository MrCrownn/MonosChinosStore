import { useEffect,useState } from "react";
import { buscarImagenes } from "../../services/imagenes";
import type { Fuente, ResultadoImagen } from "../../services/imagenes";

interface Props {
    terminoInicial: string;
    onElegir: (img:string) => void;
    onCerrar: ()=> void;
}

const FUENTES:{valor: Fuente; etiqueta: string}[]=[
    { valor: 'apple', etiqueta: 'Apple Music (Cds)'},
    { valor: 'anilist', etiqueta: 'AniList (anime/manga)'},
    { valor: 'openverse', etiqueta: 'Openverse  (figuras)'},
    { valor: 'wikimedia', etiqueta: 'Wikimedia (figuras)'},
];

export function BuscadorPortada({terminoInicial,onElegir, onCerrar}:Props){
    const [termino,setTermino]= useState(terminoInicial);
    const [fuente,setFuente]=useState <Fuente>('apple');
    const [resultados, setResultados]=useState <ResultadoImagen[]>([]);
    const [cargando, setCargando]= useState(false);
    const [error, setError]= useState('');

    useEffect(()=>{
        const anterior= document.body.style.overflow;
        document.body.style.overflow='hidden';
        return()=>{
            document.body.style.overflow=anterior;
        };
    },[]);
    useEffect(()=> {
        function alPresionar(e:KeyboardEvent){
            if(e.key === 'Escape') onCerrar();
        }
        document.addEventListener('keydown',alPresionar);
        return ()=>document.removeEventListener('keydown',alPresionar);
    },[onCerrar]);

    async function buscar(){
        if (cargando) return;
        setError('');
        if(termino.trim()===''){
            setError('Escribe algo para buscar.');
            return;
        }
        setCargando(true);
        try {
            const datos= await buscarImagenes(termino,fuente);
            setResultados(datos);
            if (datos.length===0){
                setError('No se encontraron imagenes. Prueba con otro término u otra fuente.');
            }
        } catch (e) {
            setResultados([]);
            setError(e instanceof Error ? e.message : 'Error al buscar imágenes.');
        }finally{
            setCargando(false)
        }
    }
    
    return (
        <>
            <div 
                className="modal fade show"
                style={{display: 'block'}}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby="tituloBuscador"
            >
             <div className="modal-dialog modal-lg modal-dialog-scrollable">
                <div className="modal-content">
                    <div className="modal-header">
                        <h2 className="h5 mb-0" id="tituloBuscador"> Buscar imagen</h2>
                        <button type="button" className="btn-close" onClick={onCerrar} aria-label="Cerrar"></button>
                    </div>
                    <div className="modal-body">
                        <div className="row g-2 mb-3">
                            <div className="col-md-7">
                                <label className="form-label" htmlFor="buscarImg">Término</label>
                                <input id="buscarImg"
                                    autoFocus
                                    className="form-control"
                                    value={termino}
                                    onChange={(e)=> setTermino(e.target.value)}
                                    onKeyDown={(e) => { if (e.key ==='Enter') buscar();}}
                                    placeholder="ej: Ado, Nendoroid Naruto, Full Metal Alchemist..." 
                                    maxLength={70}
                                />
                                    
                            </div>
                            <div className="col-md-3">
                                <label className="form-label" htmlFor="fuenteImg">Fuente</label>
                                <select className="form-select" id="fuenteImg"
                                        value={fuente}
                                        onChange={(e) => {
                                            setFuente(e.target.value as Fuente);
                                            setResultados([]);
                                            setError('');
                                        }}>
                                    {FUENTES.map( (f) => (
                                        <option key={f.valor} value={f.valor}> {f.etiqueta}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-2 d-flex align-items-end">
                                <button type="button" className="btn btn-rojo w-100" onClick={buscar} disabled={cargando}>
                                    {cargando ? '...': 'Buscar'}
                                </button>
                            </div>
                        </div>
                        
                        {error &&  <div className="alert alert-warning py-2 small"> {error}</div>}
                        {cargando &&<p className="text-center text-muted py-4"> Buscando... </p>}

                        {!cargando && resultados.length > 0 && (
                            <div className="grid-portadas">
                                {resultados.map((r)=> (
                                    <button
                                     type="button"
                                     key={r.id}
                                     onClick={()=> onElegir(r.img)}
                                     title={`${r.titulo} · ${r.autor}`}
                                     >
                                        <img 
                                            src={r.img}
                                            alt={r.titulo} 
                                            loading="lazy" 
                                            onError={(e)=>{
                                                const img=e.currentTarget;
                                                img.onerror=null;
                                                img.src='https://placehold.co/240x240/f5f5f5/BA1E1E?text=Sin+imagen'
                                            }}    
                                        />
                                        <div className="small fw-semibold text-truncate mt-1">{r.titulo}</div>
                                        <div className="text-muted" style={{fontSize: '0.7rem'}}>
                                            {r.autor}{r.anio ? ` .${r.anio}`: ''}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="modal-footer">
                            <span className="text-muted small me-auto">Clic en una imagen para usarla como portada</span>
                            <button type="button" className="btn btn-outline-secondary" onClick={onCerrar}>Cancelar</button>
                    </div>
                </div>
             </div>
            
            </div>
            <div className="modal-backdrop fade show" onClick={onCerrar}></div>
        </>
    );
}