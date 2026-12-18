'use strict';
/* Acessos da equipe: o gerente cria usuário e senha pelo próprio Studio.
   Tudo passa pela função segura "team-users" no Supabase (só gerentes). */
(() => {
  const el = id => document.getElementById(id);
  const status = text => { el('access-status').textContent = text || ''; };
  const when = v => v ? new Date(v).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'}) : 'nunca entrou';
  const cell = (row, text, cls) => { const td = document.createElement('td'); td.textContent = text; if (cls) td.className = cls; row.append(td); return td; };
  const btn = (parent, text, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = fn; parent.append(b); return b; };

  async function load() {
    const list = el('access-list'); list.replaceChildren();
    el('access-new').hidden = true;
    if (!window.BartzCloud?.active) { status('Entre na nuvem com a conta do gerente para gerenciar os acessos.'); return; }
    if (BartzCloud.role !== 'manager') { status('Apenas o gerente pode criar e remover acessos. Peça ao gerente da loja.'); return; }
    status('Carregando acessos…');
    try {
      const reply = await BartzCloud.team('list');
      if (!Array.isArray(reply?.users)) throw new Error('A função “team-users” do Supabase respondeu sem a lista de acessos. Confira se o código publicado nela é o do Studio (supabase/functions/team-users/index.ts).');
      const {users} = reply;
      el('access-new').hidden = false;
      status(users.length + (users.length === 1 ? ' acesso' : ' acessos'));
      for (const u of users) {
        const tr = document.createElement('tr');
        cell(tr, u.login, 'access-login');
        cell(tr, u.name || '—');
        cell(tr, u.role === 'manager' ? 'Gerente' : 'Colaborador');
        cell(tr, when(u.lastSignIn));
        const actions = cell(tr, '', 'access-actions');
        btn(actions, 'Trocar senha', 'text-button', async () => {
          const password = prompt('Nova senha para ' + u.login + ' (mínimo 6 caracteres):');
          if (!password) return;
          try { await BartzCloud.team('password', {id: u.id, password}); status('Senha de ' + u.login + ' alterada.'); }
          catch (e) { status(e.message); }
        });
        btn(actions, u.role === 'manager' ? 'Tornar colaborador' : 'Tornar gerente', 'text-button', async () => {
          try { await BartzCloud.team('role', {id: u.id, role: u.role === 'manager' ? 'member' : 'manager'}); await load(); }
          catch (e) { status(e.message); }
        });
        btn(actions, 'Remover', 'text-button danger', async () => {
          if (!confirm('Remover o acesso de ' + u.login + '? A pessoa não conseguirá mais entrar.')) return;
          try { await BartzCloud.team('delete', {id: u.id}); await load(); status('Acesso de ' + u.login + ' removido.'); }
          catch (e) { status(e.message); }
        });
        list.append(tr);
      }
    } catch (e) { status(e.message); }
  }

  el('access-new').onclick = () => { el('access-form').hidden = false; el('access-name').focus(); };
  el('access-cancel').onclick = () => { el('access-form').reset(); el('access-form').hidden = true; };
  el('access-login').oninput = e => { e.target.value = e.target.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.').replace(/[^a-z0-9._-]/g, ''); };
  el('access-form').onsubmit = async e => {
    e.preventDefault();
    const submit = e.target.querySelector('[type=submit]'); submit.disabled = true;
    const login = el('access-login').value.trim(), password = el('access-password').value;
    try {
      await BartzCloud.team('create', {login, password, name: el('access-name').value.trim(), role: el('access-role').value});
      e.target.reset(); e.target.hidden = true;
      await load();
      status('Acesso criado! Usuário: ' + login + ' · passe a senha para a pessoa pessoalmente.');
    } catch (err) { status(err.message); }
    finally { submit.disabled = false; }
  };
  document.querySelectorAll('[data-view="access"]').forEach(b => b.addEventListener('click', () => { show('access'); load(); }));
})();
