import "../styles/card.css";

function Card ({numero, texto}) {
return (
    
    <div className="card">
        
        <h2>{numero}</h2>
        <p>{texto}</p>
        
    </div>
);
}

export default Card;
