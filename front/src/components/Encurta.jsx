import { useState } from 'react';
import './Encurta.css';

function Encurta() {
  const [urlOriginal, setUrlOriginal] = useState('');
  const [linkPersonalizado, setLinkPersonalizado] = useState('');
  const [urlEncurtada, setUrlEncurtada] = useState('');
  const [tipoEncurtamento, setTipoEncurtamento] = useState('automatico'); // 'automatico' ou 'personalizado'
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [copiado, setCopiado] = useState(false);

  const encurtarUrl = async () => {
    if (!urlOriginal) {
      setErro('Por favor, insira uma URL válida');
      return;
    }

    if (tipoEncurtamento === 'personalizado' && !linkPersonalizado) {
      setErro('Por favor, insira um link personalizado');
      return;
    }

    setLoading(true);
    setErro('');
    setUrlEncurtada('');
    setCopiado(false);

    try {
      const endpoint = tipoEncurtamento === 'automatico' 
        ? 'http://localhost:5025/encurtar' 
        : 'http://localhost:5025/encurtar/linkPersonalizado';

      const body = tipoEncurtamento === 'automatico'
        ? { urlOriginal }
        : { urlOriginal, linkPersonalizado };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || 'Erro ao encurtar URL');
      }

      const data = await response.json();
      setUrlEncurtada(data.urlCurta);
    } catch (error) {
      setErro(error.message || 'Erro ao encurtar URL. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const copiarUrl = () => {
    navigator.clipboard.writeText(urlEncurtada);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const limpar = () => {
    setUrlOriginal('');
    setLinkPersonalizado('');
    setUrlEncurtada('');
    setErro('');
    setCopiado(false);
  };

  return (
    <div className="encurta-container">
      <div className="encurta-card">
        <h1 className="titulo">Encurtador de URL</h1>
        <p className="subtitulo">Transforme links longos em URLs curtas e fáceis de compartilhar</p>

        <div className="form-grupo">
          <label htmlFor="urlOriginal">URL Original</label>
          <input
            id="urlOriginal"
            type="url"
            placeholder="https://exemplo.com/sua-url-muito-longa"
            value={urlOriginal}
            onChange={(e) => setUrlOriginal(e.target.value)}
            className="input-url"
          />
        </div>

        <div className="opcoes-tipo">
          <label className="opcao-radio">
            <input
              type="radio"
              value="automatico"
              checked={tipoEncurtamento === 'automatico'}
              onChange={(e) => setTipoEncurtamento(e.target.value)}
            />
            <span>Encurtamento Automático</span>
          </label>
          <label className="opcao-radio">
            <input
              type="radio"
              value="personalizado"
              checked={tipoEncurtamento === 'personalizado'}
              onChange={(e) => setTipoEncurtamento(e.target.value)}
            />
            <span>Link Personalizado</span>
          </label>
        </div>

        {tipoEncurtamento === 'personalizado' && (
          <div className="form-grupo">
            <label htmlFor="linkPersonalizado">Link Personalizado</label>
            <input
              id="linkPersonalizado"
              type="text"
              placeholder="meu-link-customizado"
              value={linkPersonalizado}
              onChange={(e) => setLinkPersonalizado(e.target.value)}
              className="input-url"
            />
          </div>
        )}

        <div className="botoes-acao">
          <button onClick={encurtarUrl} disabled={loading} className="btn-encurtar">
            {loading ? 'Encurtando...' : 'Encurtar URL'}
          </button>
          <button onClick={limpar} className="btn-limpar">
            Limpar
          </button>
        </div>

        {erro && (
          <div className="mensagem-erro">
            {erro}
          </div>
        )}

        {urlEncurtada && (
          <div className="resultado">
            <h3>URL Encurtada:</h3>
            <div className="url-resultado">
              <a href={urlEncurtada} target="_blank" rel="noopener noreferrer">
                {urlEncurtada}
              </a>
              <button onClick={copiarUrl} className="btn-copiar">
                {copiado ? '✓ Copiado!' : 'Copiar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Encurta;
