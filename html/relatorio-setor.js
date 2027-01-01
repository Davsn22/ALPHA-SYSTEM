(() => {
  const API = "https://script.google.com/macros/s/AKfycbx66pVInkA-smLtXVBgI7OdDxPdz9U8tjLNDi509qvGU5j6wTMR5hvAmWU8SNFLMyDw2Q/exec";
  const cfg = document.body.dataset;
  const $ = id => document.getElementById(id);
  let dados = [];
  const ico = (d, size=16) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="${d}"/></svg>`;
  document.querySelector(".topbar-in .brand")?.insertAdjacentHTML("afterbegin", `<span class="brand-mark">${ico("M4 19 10 5h4l6 14M7 13h10",20)}</span>`);
  $("refresh").innerHTML = `${ico("M20 7v5h-5M4 17v-5h5M5.6 9a7 7 0 0 1 11.9-2L20 12M4 12l2.5 5a7 7 0 0 0 11.9-2",15)} Atualizar`;
  $("csv").innerHTML = `${ico("M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4",15)} Exportar CSV`;
  const normalizar = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function chamar(action, params={}) {
    const q = new URLSearchParams({action, ...params});
    const res = await fetch(`${API}?${q}`, {cache:"no-store"});
    if (!res.ok) throw new Error(`Servidor respondeu HTTP ${res.status}`);
    const j = await res.json();
    if (j?.success === false) throw new Error(j.message || "Falha ao carregar dados");
    return j;
  }
  function lista(j, keys=["data","contas","clientes","materiais","estoque","orcamentos"]) {
    if (Array.isArray(j)) return j;
    for (const k of keys) if (Array.isArray(j?.[k])) return j[k];
    const numeric = Object.keys(j || {}).filter(k => /^\d+$/.test(k)).sort((a,b)=>Number(a)-Number(b)).map(k=>j[k]);
    if (numeric.length) return numeric.filter(x => x && typeof x === "object");
    const values = Object.values(j || {});
    return values.length && values.every(x => x && typeof x === "object") ? values : [];
  }
  async function carregar() {
    $("state").textContent = "Carregando dados da planilha…";
    try {
      switch (cfg.report) {
        case "comercial": {
          const [os, orc] = await Promise.all([chamar("getListOS"), chamar("getOrcamentos")]);
          dados = lista(os).map(x=>({...x, Tipo:"Ordem de serviço"})).concat(lista(orc).map(x=>({...x, Tipo:"Orçamento"}))); break;
        }
        case "design": dados = lista(await chamar("getKanban")); break;
        case "producao": dados = lista(await chamar("getListOS")); break;
        case "estoque": dados = lista(await chamar("getEstoque")); break;
        case "financeiro": {
          const [pagar, receber] = await Promise.all([chamar("listarContas",{tipo:"pagar"}), chamar("listarContas",{tipo:"receber"})]);
          dados = lista(pagar).map(x=>({...x, Tipo:"A pagar"})).concat(lista(receber).map(x=>({...x, Tipo:"A receber"}))); break;
        }
        case "clientes": dados = lista(await chamar("getClientes")); break;
      }
      $("state").textContent = `${dados.length} registro${dados.length===1?"":"s"} carregado${dados.length===1?"":"s"}.`;
      render();
    } catch (e) { $("state").textContent = `Não foi possível carregar os dados: ${e.message}`; $("rows").innerHTML = `<tr><td colspan="8" class="empty">Confira a conexão com a API e tente atualizar.</td></tr>`; }
  }
  function filtrados() {
    const termo=normalizar($("search").value), inicio=$("start").value, fim=$("end").value;
    return dados.filter(row=>{
      const text=normalizar(Object.values(row||{}).join(" "));
      if (termo && !text.includes(termo)) return false;
      if (inicio || fim) {
        const raw=Object.entries(row||{}).find(([k,v])=>/data|date|cadastro|vencimento/i.test(k) && v)?.[1];
        const date=parseDate(raw); if (date) { const iso=date.toISOString().slice(0,10); if (inicio && iso<inicio || fim && iso>fim) return false; }
      }
      return true;
    });
  }
  function parseDate(v) { if (!v) return null; const d=new Date(v); return Number.isNaN(+d)?null:d; }
  function render() {
    const rows=filtrados(); $("count").textContent=rows.length.toLocaleString("pt-BR");
    const pending=rows.filter(r=>/pend|abert|andamento|atras/i.test(String(r.STATUS||r.Status||r.status||r.SITUACAO||r.situacao||""))).length;
    $("pending").textContent=pending.toLocaleString("pt-BR");
    const total=rows.reduce((a,r)=>a+(Number(String(r.VALOR??r.valor??r.Total??r.total??"").replace(/[^\d,.-]/g,"").replace(",","."))||0),0);
    $("amount").textContent=total?total.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}):"—";
    const keys=[...new Set(rows.flatMap(r=>Object.keys(r||{})))].slice(0,7);
    $("head").innerHTML=keys.length?keys.map(k=>`<th>${esc(k)}</th>`).join(""):"<th>Informação</th>";
    $("rows").innerHTML=rows.length?rows.slice(0,500).map(r=>`<tr>${keys.map(k=>`<td>${esc(format(r[k]))}</td>`).join("")}</tr>`).join(""):`<tr><td colspan="8" class="empty">Nenhum registro corresponde aos filtros.</td></tr>`;
  }
  function format(v) { if (v instanceof Date) return v.toLocaleDateString("pt-BR"); if (typeof v==="string" && /^\d{4}-\d\d-\d\d/.test(v)) { const d=new Date(v); if(!Number.isNaN(+d)) return d.toLocaleDateString("pt-BR"); } if (typeof v==="object" && v!==null) return JSON.stringify(v); return v ?? "—"; }
  $("search").addEventListener("input",render); $("start").addEventListener("change",render); $("end").addEventListener("change",render); $("refresh").addEventListener("click",carregar);
  $("csv").addEventListener("click",()=>{const rows=filtrados();if(!rows.length)return;const keys=[...new Set(rows.flatMap(r=>Object.keys(r||{})))];const csv=[keys,...rows.map(r=>keys.map(k=>r[k]??""))].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download=`relatorio-${cfg.report}.csv`;a.click();URL.revokeObjectURL(a.href);});
  carregar();
})();
