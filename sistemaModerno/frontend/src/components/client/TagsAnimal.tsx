import { t } from "../../services/idioma";
import "./TagsAnimal.css";

/**
 * Tags do animal nos cartões da loja, como no Figma: pílulas que ocupam a largura da coluna,
 * a primeira fileira rosa e a segunda amarela. Sem tags, o bloco não aparece.
 */
export default function TagsAnimal({ tags }: { tags: string[] }) {
    if (tags.length === 0) return null;

    const metade = Math.ceil(tags.length / 2);
    const fileiras = [
        { cor: "petTagRosa", tags: tags.slice(0, metade) },
        { cor: "petTagAmarela", tags: tags.slice(metade) },
    ].filter(fileira => fileira.tags.length > 0);

    return (
        <div className="petTags">
            <span className="tagTitle">{t("TAGs:")}</span>
            {fileiras.map(fileira => (
                <ul key={fileira.cor} className="petTagFileira">
                    {fileira.tags.map(tag => (
                        <li key={tag} className={`petTag ${fileira.cor}`} title={tag}>{tag}</li>
                    ))}
                </ul>
            ))}
        </div>
    );
}
