-- Comandi dell'amministratore. Eseguire UNO alla volta in SQL Editor, cambiando l'email.

-- Primo accesso: il tuo account diventa amministratore attivo.
update public.profili set ruolo = 'amministratore', attivo = true
where id = (select id from auth.users where email = 'tua@email.it');

-- Attivare un esaminatore (ruoli: 'esaminatore' o 'analista').
update public.profili set ruolo = 'esaminatore', attivo = true, nome = 'Nome Cognome'
where id = (select id from auth.users where email = 'collega@email.it');

-- Disattivare un operatore (i suoi dati restano).
update public.profili set attivo = false
where id = (select id from auth.users where email = 'collega@email.it');

-- Elenco degli operatori.
select u.email, p.nome, p.ruolo, p.attivo from public.profili p join auth.users u on u.id = p.id;

-- SOLO dopo etica, consenso, protezione dei dati e conferma dei parametri:
-- update public.impostazioni set fase = 'studio';

-- Cancellare tutti i dati di collaudo (irreversibile: prima scaricare una copia).
-- delete from public.sedute where collaudo;
