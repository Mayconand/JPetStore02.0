import { t, idiomaAtual, moedaLocal } from "../../services/idioma";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarClientes, type ClienteAdmin } from "../../services/lojaAdmin";
import { mensagemDeErro } from "../../services/api";
import MenuUsuario from "../../components/client/MenuUsuario";
import logo from "../../assets/imagens/logos/logoJPetStore.png";
import "./ListaCategoria.css";
import "./ClientesCuponsAdm.css";

/** RF25 — Ver clientes que realizaram pedidos. Visual no padrão da lista de animais do painel. */
export default function ClientesAdm() {
    const [clientes, setClientes] = useState<ClienteAdmin[] | null>(null);
    const [busca, setBusca] = useState("");
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;
        listarClientes().then(lista => { if (ativo) setClientes(lista); })
            .catch(falha => { if (ativo) setErro(mensagemDeErro(falha)); });
        return () => { ativo = false; };
    }, []);

    const normalizar = (valor: string) => valor.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
    const filtrados = clientes?.filter(cliente =>
        normalizar(`${cliente.nome} ${cliente.sobrenome} ${cliente.email}`).includes(normalizar(busca.trim())));

    const total = clientes?.length ?? 0;

    return (
        <div className="lista-cat-page">
            <div className="lista-cat-container">
                <header className="lista-cat-header">
                    <Link to="/DashboardAdm">
                        <img src={logo} alt="JPetStore Demo" className="lista-cat-logo" />
                    </Link>

                    <div className="lista-cat-user-area">
                        <button type="button" className="lista-cat-bell-btn" title={t("Notificações")}>
                            <svg viewBox="0 0 24 24" fill="none">
                                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>

                        <div className="lista-cat-user-pill">
                            <MenuUsuario admin icone={<svg viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
                                <path d="M4 21C4 16.5 7.5 14 12 14C16.5 14 20 16.5 20 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>} />
                        </div>
                    </div>
                </header>

                <Link to="/DashboardAdm" className="cli-voltar">{t("← Voltar ao painel")}</Link>

                <div className="lista-cat-search-bar">
                    <input
                        type="search"
                        placeholder={t("Buscar por nome ou e-mail")}
                        aria-label={t("Buscar por nome ou e-mail")}
                        value={busca}
                        onChange={e => setBusca(e.target.value)}
                    />
                    <svg viewBox="0 0 24 24" fill="none">
                        <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
                        <path d="M16 16L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </div>

                <div className="lista-cat-controls-row">
                    <div className="cli-banner">
                        <div className="cli-banner-faixa">
                            <svg viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
                                <path d="M5 20C5 16.5 8 14.5 12 14.5C16 14.5 19 16.5 19 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                        </div>
                        <div className="cli-banner-texto">
                            <h1>{t("Clientes")}</h1>
                            {clientes && <span>{total === 1 ? t("1 cliente com pedidos") : t("{quantidade} clientes com pedidos", { quantidade: total })}</span>}
                        </div>
                    </div>
                </div>

                <div className="lista-cat-table-card">
                    <table className="lista-cat-table">
                        <thead>
                            <tr>
                                <th>{t("Nome")}</th><th>{t("E-mail")}</th><th>{t("Telefone")}</th>
                                <th>{t("Pedidos")}</th><th>{t("Valor total")}</th><th>{t("Último pedido")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {erro && <tr><td colSpan={6} className="lista-cat-empty" role="alert">{t(erro)}</td></tr>}
                            {!clientes && !erro && <tr><td colSpan={6} className="lista-cat-empty" role="status">{t("Carregando clientes...")}</td></tr>}
                            {filtrados?.length === 0 && <tr><td colSpan={6} className="lista-cat-empty">{t("Nenhum cliente encontrado.")}</td></tr>}
                            {filtrados?.map(cliente => (
                                <tr key={cliente.id}>
                                    <td>{cliente.nome} {cliente.sobrenome}</td>
                                    <td className="cli-email">{cliente.email}</td>
                                    <td>{cliente.telefone || "—"}</td>
                                    <td><span className="cli-qtd">{cliente.quantidadePedidos}</span></td>
                                    <td className="cli-total">{moedaLocal(cliente.valorTotalGasto)}</td>
                                    <td>{new Date(cliente.ultimoPedido).toLocaleDateString(idiomaAtual())}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
