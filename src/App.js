import './App.css';
import { ImageEditor } from 'react-image-mask-editor';

function App() {
  return (
    <div className="App">
      <ImageEditor image={`${process.env.PUBLIC_URL}/example-image.jpeg`} />
    </div>
  );
}

export default App;
