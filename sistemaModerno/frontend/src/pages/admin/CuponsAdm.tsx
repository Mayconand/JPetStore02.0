import { t, idiomaAtual } from "../../services/idioma";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { criarCupom, listarCuponsAtivos, type CupomAtivo } from "../../services/lojaAdmin";
import { mensagemDeErro } from "../../services/api";
import "./CadastroCachorro.css";
import "./ListaCategoria.css";
import "./ClientesCuponsAdm.css";

/** "2026-12-31" → data local, sem o deslocamento de fuso que new Date("2026-12-31") causaria. */
function formatarData(data: string): string {
    const [ano, mes, dia] = data.split("-").map(Number);
    return new Date(ano, mes - 1, dia).toLocaleDateString(idiomaAtual());
}

/** Códigos de erro do backend que chegam sem texto próprio. */
const ERROS_CUPOM: Record<string, string> = {
    CUPOM_JA_EXISTE: "Já existe um cupom com esse código.",
};

/** RF29 — Criar cupom promocional e ver os cupons que ainda podem ser usados. Visual no padrão do cadastro de animal. */
export default function CuponsAdm() {
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [cupons, setCupons] = useState<CupomAtivo[] | null>(null);
    const [erroLista, setErroLista] = useState("");

    const carregarCupons = useCallback(async () => {
        try {
            setCupons(await listarCuponsAtivos());
            setErroLista("");
        } catch (falha) {
            setErroLista(mensagemDeErro(falha));
        }
    }, []);

    useEffect(() => {
        let ativo = true;
        listarCuponsAtivos()
            .then(lista => { if (ativo) setCupons(lista); })
            .catch(falha => { if (ativo) setErroLista(mensagemDeErro(falha)); });
        return () => { ativo = false; };
    }, []);

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        const campos = new FormData(formulario);
        const codigo = String(campos.get("codigo")).trim().toUpperCase();
        setErro("");
        setSucesso("");
        setSalvando(true);
        try {
            await criarCupom(codigo, Number(campos.get("percentual")), String(campos.get("validade")));
            formulario.reset();
            setSucesso(t("Cupom {codigo} criado.", { codigo }));
            await carregarCupons();
        } catch (falha) {
            const mensagem = mensagemDeErro(falha);
            setErro(ERROS_CUPOM[mensagem] ?? mensagem);
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="cad-page">
            <div className="cad-wrapper cup-wrapper">
                <div className="cad-top-bar">
                    <h1 className="cad-title">{t("Criar cupom")}</h1>
                    <Link to="/DashboardAdm" className="cad-back-link">{t("← Voltar ao painel")}</Link>
                </div>

                <form className="cad-card" onSubmit={salvar}>
                    <div className="cad-field">
                        <label htmlFor="cupom-codigo">{t("Código do cupom:")}</label>
                        <input id="cupom-codigo" name="codigo" required maxLength={64} className="cup-codigo" />
                        <span className="cup-dica">{t("É o código que o cliente digita no carrinho.")}</span>
                    </div>

                    <div className="cup-two-cols">
                        <div className="cad-field">
                            <label htmlFor="cupom-percentual">{t("Desconto:")}</label>
                            <div className="cup-sufixo">
                                <input id="cupom-percentual" name="percentual" type="number" required min="0.01" max="100" step="0.01" />
                                <span>%</span>
                            </div>
                        </div>
                        <div className="cad-field">
                            <label htmlFor="cupom-validade">{t("Válido até:")}</label>
                            <input id="cupom-validade" name="validade" type="date" required />
                        </div>
                    </div>

                    <button type="submit" className="cad-submit-btn" disabled={salvando}>
                        {salvando ? t("Criando...") : t("Criar cupom")}
                    </button>

                    {erro && <p role="alert" className="cup-erro">{t(erro)}</p>}
                    {sucesso && <p role="status" className="cup-sucesso">{sucesso}</p>}
                </form>

                <h2 className="cup-subtitulo">{t("Cupons ativos")}</h2>
                <div className="lista-cat-table-card cup-tabela">
                    <table className="lista-cat-table">
                        <thead>
                            <tr><th>{t("Código")}</th><th>{t("Desconto")}</th><th>{t("Válido até")}</th></tr>
                        </thead>
                        <tbody>
                            {erroLista && <tr><td colSpan={3} className="lista-cat-empty" role="alert">{t(erroLista)}</td></tr>}
                            {!erroLista && !cupons && <tr><td colSpan={3} className="lista-cat-empty" role="status">{t("Carregando cupons...")}</td></tr>}
                            {!erroLista && cupons?.length === 0 && <tr><td colSpan={3} className="lista-cat-empty">{t("Nenhum cupom ativo.")}</td></tr>}
                            {!erroLista && cupons?.map(cupom => (
                                <tr key={cupom.id}>
                                    <td className="cup-codigo-celula">{cupom.codigo}</td>
                                    <td><span className="cli-qtd">{cupom.percentual.toLocaleString(idiomaAtual())}%</span></td>
                                    <td>{formatarData(cupom.dataValidade)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
