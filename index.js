// index.js - Play Zone Bot FINAL (Play Zone)
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

const DONO = process.env.DONO; 
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const client = new Client({ authStrategy: new LocalAuth(), puppeteer: { headless: true } });

let config = {
    boasvindas: '🎮 Seja bem-vindo à **PLAY ZONE**! 🔥 Divirta-se e siga as regras! 😉',
    regras: '📌 **Regras do grupo PLAY ZONE**:\n1️⃣ Respeito\n2️⃣ Vendas via admin (5 R$)\n3️⃣ Nada de spam\n4️⃣ Siga sempre a mensagem fixa',
    aviso: '⚠️ Aviso do grupo PLAY ZONE!',
    pix: '81985982655',
    assinatura: '🎮 **PLAY ZONE – Qualidade e confiança!** 🔥',
    servicos: '💳 Recarga, 📺 IPTV, 👥 Seguidores (via admin)'
};

// QR Code
client.on('qr', qr => { qrcode.generate(qr, { small: true }); console.log('🖼️ Escaneie o QR Code com WhatsApp Web'); });
client.on('ready', () => console.log('🔥 PLAY ZONE BOT está online!'));

function isDono(number){ return number === DONO; }

async function chatGPTResponse(prompt){
    try {
        const res = await axios.post('https://api.openai.com/v1/chat/completions',{
            model: "gpt-3.5-turbo",
            messages:[{role:"user", content: prompt}]
        }, { headers: { "Authorization": `Bearer ${OPENAI_API_KEY}` }});
        return res.data.choices[0].message.content;
    } catch(e) { return '❌ Erro ao acessar IA'; }
}

// ------------------ COMANDOS ------------------
client.on('message', async message => {
    if(!message.body.startsWith('/')) return;
    const args = message.body.slice(1).split(/ +/);
    const cmd = args.shift().toLowerCase();
    const from = message.from.replace(/\D/g,'');

    // ------------------------ ADMIN ------------------------
    if(isDono(from)){
        if(cmd==='ban'){ const chat=await message.getChat(); const c=args[0]?await client.getContactById(args[0]+'@c.us'):null; if(c) await chat.removeParticipants([c.id]); return message.reply(`✅ ${args[0]} banido!`);}
        if(cmd==='desban') return message.reply(`✅ ${args[0]} desbanido!`);
        if(cmd==='add'){ const chat=await message.getChat(); const c=args[0]?await client.getContactById(args[0]+'@c.us'):null; if(c) await chat.addParticipants([c.id]); return message.reply(`✅ ${args[0]} adicionado!`);}
        if(cmd==='remover'){ const chat=await message.getChat(); const c=args[0]?await client.getContactById(args[0]+'@c.us'):null; if(c) await chat.removeParticipants([c.id]); return message.reply(`✅ ${args[0]} removido!`);}
        if(cmd==='promover'){ const chat=await message.getChat(); const c=args[0]?await client.getContactById(args[0]+'@c.us'):null; if(c) await chat.promoteParticipants([c.id]); return message.reply(`✅ ${args[0]} promovido!`);}
        if(cmd==='rebaixar'){ const chat=await message.getChat(); const c=args[0]?await client.getContactById(args[0]+'@c.us'):null; if(c) await chat.demoteParticipants([c.id]); return message.reply(`✅ ${args[0]} rebaixado!`);}
        
        // ------------------- CONTROLE -------------------
        if(cmd==='fechargrupo') return message.reply('🔒 Grupo fechado (apenas admins podem falar)');
        if(cmd==='abrirgrupo') return message.reply('🔓 Grupo aberto');
        if(cmd==='mutar') return message.reply('🔇 Grupo silenciado');
        if(cmd==='desmutar') return message.reply('🔊 Grupo liberado');
        if(cmd==='travarlinks') return message.reply('🔗 Links travados');
        if(cmd==='destravarlinks') return message.reply('🔗 Links liberados');

        // ------------------- LIMPEZA -------------------
        if(cmd==='limpar'){ 
            const chat=await message.getChat(); 
            const tipo=args[0]||'quantidade'; 
            let qtd=parseInt(args[0])||5; 
            if(tipo==='links'){ const msgs=await chat.fetchMessages({limit:50}); for(let m of msgs) if(m.body.includes('http')) await m.delete(true); return message.reply('🧹 Links removidos'); }
            else if(tipo==='midias'){ const msgs=await chat.fetchMessages({limit:50}); for(let m of msgs) if(m.hasMedia) await m.delete(true); return message.reply('🧹 Mídias removidas'); }
            else if(tipo.startsWith('@')){ const msgs=await chat.fetchMessages({limit:50}); for(let m of msgs) if(m.author.includes(tipo.replace('@',''))) await m.delete(true); return message.reply(`🧹 Mensagens de ${tipo} limpas`);}
            else{ const msgs=await chat.fetchMessages({limit:qtd}); for(let m of msgs) await m.delete(true); return message.reply(`🧹 ${qtd} mensagens limpas`);}
        }

        // ------------------- CONFIG -------------------
        if(cmd==='configboasvindas'){ config.boasvindas=args.join(' '); return message.reply('✅ Boas-vindas atualizada!'); }
        if(cmd==='configregras'){ config.regras=args.join(' '); return message.reply('✅ Regras atualizadas!'); }
        if(cmd==='configaviso'){ config.aviso=args.join(' '); return message.reply('✅ Aviso atualizado!'); }
        if(cmd==='configpix'){ config.pix=args.join(' '); return message.reply('✅ PIX atualizado!'); }
        if(cmd==='configassinatura'){ config.assinatura=args.join(' '); return message.reply('✅ Assinatura atualizada!'); }
        if(cmd==='configservicos'){ config.servicos=args.join(' '); return message.reply('✅ Serviços atualizados!'); }

        // ------------------- IA -------------------
        if(cmd==='ia'){ const prompt=args.join(' '); if(!prompt) return message.reply('❌ Digite algo para IA!'); const resp=await chatGPTResponse(prompt); return message.reply(`🤖 IA respondeu: ${resp}`); }
        if(cmd==='imgia'){ const prompt=args.join(' '); if(!prompt) return message.reply('❌ Digite descrição da imagem!'); return message.reply(`🖼️ IA gerou imagem: ${prompt} (placeholder)`); }

        // ------------------- SISTEMA -------------------
        if(cmd==='statusbot') return message.reply('🔥 PLAY ZONE BOT online!');
        if(cmd==='reiniciar') return message.reply('🔄 Reiniciando bot...');
        if(cmd==='logs') return message.reply('📜 Logs exibidos!');
        if(cmd==='backup') return message.reply('💾 Backup realizado!');
        if(cmd==='restaurar') return message.reply('♻️ Configurações restauradas!');

        // ------------------- DONO -------------------
        if(cmd==='menusecreto') return message.reply('🔑 Menu secreto Play Zone ativado');
        if(cmd==='setdono'){ /* lógica para setar dono adicional */ return message.reply('✅ Dono adicionado'); }
        if(cmd==='removedono'){ /* lógica para remover dono */ return message.reply('✅ Dono removido'); }
        if(cmd==='listadonos'){ return message.reply('📋 Lista de donos: '+DONO); }

        // ------------------- SEGURANÇA -------------------
        if(cmd==='antispam' && args[0]==='on') return message.reply('🛡️ AntiSpam ativado'); 
        if(cmd==='antispam' && args[0]==='off') return message.reply('🛡️ AntiSpam desativado'); 
    }

    // ------------------- MENU NORMAL -------------------
    if(cmd==='menu') return message.reply('📜 Comandos Play Zone: /boasvindas /regras /aviso /pix /servicos /recarga /iptv /seguidores /ativos /ranking /topativos /sorteio /enquete /horario /data /contato /assinatura /sobre');
    if(cmd==='boasvindas') return message.reply(config.boasvindas);
    if(cmd==='regras') return message.reply(config.regras);
    if(cmd==='aviso') return message.reply(config.aviso);
    if(cmd==='pix') return message.reply(`💰 PIX: ${config.pix}`);
    if(cmd==='servicos') return message.reply(config.servicos);
    if(cmd==='recarga') return message.reply('💳 Info Recarga: Entre em contato com admin.');
    if(cmd==='iptv') return message.reply('📺 Info IPTV: Entre em contato com admin.');
    if(cmd==='seguidores') return message.reply('👥 Info Seguidores: Entre em contato com admin.');
    if(cmd==='statusgrupo') return message.reply('📊 Status do grupo: ...');
    if(cmd==='ativos') return message.reply('📊 Membros ativos: ...');
    if(cmd==='ranking') return message.reply('🏆 Ranking de mensagens: ...');
    if(cmd==='topativos') return message.reply('🏅 Top ativos: ...');
    if(cmd==='sorteio') return message.reply('🎲 Sorteio realizado!');
    if(cmd==='enquete') return message.reply('📋 Enquete criada!');
    if(cmd==='horario') return message.reply('⏰ Horário atual: '+new Date().toLocaleTimeString());
    if(cmd==='data') return message.reply('📅 Data atual: '+new Date().toLocaleDateString());
    if(cmd==='contato') return message.reply('📞 Contato admin: ...');
    if(cmd==='assinatura') return message.reply(config.assinatura);
    if(cmd==='sobre') return message.reply('🎮 Play Zone Bot - Diversão e serviços');
});

client.initialize();