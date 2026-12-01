-- JPetStore — Listar cupons ativos (RF29, administrador)
--
-- Devolve os cupons que o cliente ainda pode usar (ativos e dentro da validade),
-- exibidos na tela de criação de cupons do painel. Nenhuma tabela muda.

create or replace function jpetstore.fn_listar_cupons_ativos()
returns json
language sql
stable
set search_path = jpetstore, pg_temp
as $$
    select coalesce(json_agg(json_build_object(
               'id', c.id,
               'codigo', c.codigo,
               'percentual', c.percentual_desconto,
               'dataValidade', c.data_validade)
             order by c.data_validade, c.codigo), '[]'::json)
      from cupom c
     where c.ativo and c.data_validade >= current_date;
$$;
