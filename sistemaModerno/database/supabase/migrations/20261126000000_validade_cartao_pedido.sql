-- JPetStore — Validade do cartão nos detalhes do pedido
--
-- fn_pedido_json passa a devolver também a validade (MM/AA) do cartão usado no pagamento,
-- exibida na tela de detalhes do pedido. Nenhuma tabela muda.

create or replace function jpetstore.fn_pedido_json(p_pedido_id uuid)
returns json
language sql
stable
set search_path = jpetstore, pg_temp
as $$
    select json_build_object(
        'id', p.id,
        'dataCriacao', p.data_criacao,
        'status', p.status,
        'modalidade', p.modalidade,
        'enderecoEntrega', case when p.modalidade = 'ENTREGA' then json_build_object(
                'rua', p.entrega_rua, 'numero', p.entrega_numero, 'complemento', p.entrega_complemento,
                'bairro', p.entrega_bairro, 'cidade', p.entrega_cidade, 'estado', p.entrega_estado,
                'cep', p.entrega_cep, 'pais', p.entrega_pais) end,
        'enderecoCobranca', coalesce(p.endereco_cobranca, case when p.modalidade = 'ENTREGA' then jsonb_build_object(
            'rua',p.entrega_rua,'numero',p.entrega_numero,'complemento',p.entrega_complemento,
            'bairro',p.entrega_bairro,'cidade',p.entrega_cidade,'estado',p.entrega_estado,'cep',p.entrega_cep,'pais',p.entrega_pais) end),
        'pagamento', (select json_build_object('forma',pg.forma,'status',pg.status,'valor',pg.valor,
            'dataPagamento',pg.data_pagamento,'bandeira',c.bandeira,'ultimosDigitos',c.ultimos_digitos,
            'dataValidade',c.data_validade)
            from pagamento pg left join cartao c on c.id=pg.cartao_id
            where pg.pedido_id=p.id order by pg.data_pagamento desc,pg.id limit 1),
        'cupom', (select c.codigo from cupom c where c.id = p.cupom_id),
        'valorItens', p.valor_itens,
        'valorDesconto', p.valor_desconto,
        'valorTotal', p.valor_total,
        'canceladoEm', p.cancelado_em,
        'itens', coalesce((select json_agg(json_build_object(
                        'animalId', i.animal_id,
                        'nome', i.nome_animal,
                        'raca', (select r.nome from animal a join raca r on r.id=a.raca_id where a.id=i.animal_id),
                        'porte', coalesce((select c.porte from cachorro c where c.id=i.animal_id),(select g.porte from gato g where g.id=i.animal_id)),
                        'precoUnitario', i.preco_unitario,
                        'imagemUrl', (select im.imagem_url from imagem_animal im where im.animal_id = i.animal_id
                                       order by im.principal desc, im.ordem, im.imagem_url limit 1)) order by i.nome_animal)
                     from item_pedido i where i.pedido_id = p.id), '[]'::json))
    from pedido p
    where p.id = p_pedido_id;
$$;
