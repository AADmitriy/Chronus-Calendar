import "./Home.css"

export default function Home() {
    return (
        <>
            <div className="home-container">
                <div className="main-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <img 
                        src="https://content.imageresizer.com/images/memes/no-meme-1.jpg" 
                        alt="No meme"
                        style={{ width: '50%', height: 'auto' }}
                    />
                </div>
            </div>
        </>
    )
}