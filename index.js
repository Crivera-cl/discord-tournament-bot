const { Client, GatewayIntentBits } = require('discord.js');
const { SlashCommandBuilder } = require('@discordjs/builders');
const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v10');
const express = require('express');

// Configuración de variables de entorno
const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId || !guildId) {
    console.error('Faltan variables de entorno (DISCORD_TOKEN, CLIENT_ID o GUILD_ID).');
    process.exit(1);
}

// Configuración del cliente de Discord
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// Servidor Express para mantener el bot activo (Keep-Alive)
const app = express();
app.get('/', (req, res) => res.send('Black Sails Bot está funcionando correctamente.'));
app.listen(3000, () => console.log('Servidor Express escuchando en el puerto 3000'));

// Almacenamiento en memoria de equipos para el torneo
let equipos = [];

// Definición de Slash Commands
const commands = [
    new SlashCommandBuilder()
        .setName('customembed')
        .setDescription('Envía un anuncio Embed personalizado a un canal')
        .addChannelOption(option =>
            option.setName('canal')
                .setDescription('Canal donde enviar el embed')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('titulo')
                .setDescription('Título del embed')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('color')
                .setDescription('Color hexadecimal del borde (ej: #0099FF)')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('mensaje')
                .setDescription('Contenido del mensaje')
                .setRequired(true))
        .addAttachmentOption(option =>
            option.setName('imagen')
                .setDescription('Imagen opcional para el embed'))
        .toJSON(),
    new SlashCommandBuilder()
        .setName('registrar')
        .setDescription('Registra un equipo en el torneo')
        .addStringOption(option =>
            option.setName('equipo')
                .setDescription('Nombre del equipo')
                .setRequired(true))
        .toJSON(),
    new SlashCommandBuilder()
        .setName('eliminar')
        .setDescription('Elimina un equipo del torneo')
        .addStringOption(option =>
            option.setName('equipo')
                .setDescription('Nombre del equipo a eliminar')
                .setRequired(true))
        .toJSON(),
    new SlashCommandBuilder()
        .setName('emparejar')
        .setDescription('Sortea aleatoriamente los enfrentamientos entre los equipos registrados')
        .toJSON(),
    new SlashCommandBuilder()
        .setName('verequipos')
        .setDescription('Muestra la lista actual de equipos registrados')
        .toJSON()
];

// Registro de comandos en la API de Discord
const rest = new REST({ version: '10' }).setToken(token);

(async () => {
    try {
        console.log('Registrando comandos Slash...');
        await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
        console.log('Comandos registrados correctamente.');
    } catch (error) {
        console.error('Error al registrar los comandos:', error);
    }
})();

// Función de emparejamiento aleatorio (sin modificar la lista original)
function generarEnfrentamientos(listaEquipos) {
    const copia = [...listaEquipos];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    const parejas = [];
    for (let i = 0; i < copia.length - 1; i += 2) {
        parejas.push([copia[i], copia[i + 1]]);
    }
    return parejas;
}

// Manejador principal de interacciones
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;

    if (commandName === 'customembed') {
        const canal = interaction.options.getChannel('canal');
        const titulo = interaction.options.getString('titulo');
        const color = interaction.options.getString('color');
        const imagen = interaction.options.getAttachment('imagen');
        const mensaje = interaction.options.getString('mensaje');

        const embed = {
            color: parseInt(color.replace('#', ''), 16) || 0x0099FF,
            title: titulo,
            description: mensaje,
            timestamp: new Date(),
            footer: { text: 'Black Sails Tournament Bot' }
        };

        if (imagen) embed.image = { url: imagen.url };

        try {
            await canal.send({ embeds: [embed] });
            await interaction.reply({ content: 'Anuncio enviado correctamente.', ephemeral: true });
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Error al enviar el anuncio. Verifica los permisos del bot.', ephemeral: true });
        }
    }

    if (commandName === 'registrar') {
        const equipo = interaction.options.getString('equipo').trim();
        if (!equipos.includes(equipo)) {
            equipos.push(equipo);
            await interaction.reply({ content: `Equipo **${equipo}** registrado exitosamente.`, ephemeral: true });
        } else {
            await interaction.reply({ content: 'Este equipo ya se encuentra registrado.', ephemeral: true });
        }
    }

    if (commandName === 'eliminar') {
        const equipo = interaction.options.getString('equipo').trim();
        const index = equipos.indexOf(equipo);
        if (index > -1) {
            equipos.splice(index, 1);
            await interaction.reply({ content: `Equipo **${equipo}** eliminado del torneo.`, ephemeral: true });
        } else {
            await interaction.reply({ content: 'No se encontró ese equipo en la lista.', ephemeral: true });
        }
    }

    if (commandName === 'emparejar') {
        if (equipos.length < 2) {
            await interaction.reply({ content: 'Se necesitan al menos 2 equipos registrados para realizar el sorteo.', ephemeral: true });
            return;
        }

        const enfrentamientos = generarEnfrentamientos(equipos);
        const embed = {
            title: 'Enfrentamientos Sorteados',
            description: enfrentamientos.map(pair => `• **${pair[0]}** vs **${pair[1]}**`).join('\n'),
            color: 0x0099FF,
            timestamp: new Date(),
            footer: { text: 'Black Sails Tournament Bot' }
        };

        await interaction.channel.send({ embeds: [embed] });
        await interaction.reply({ content: 'Sorteo publicado en el canal.', ephemeral: true });
    }

    if (commandName === 'verequipos') {
        if (equipos.length === 0) {
            await interaction.reply({ content: 'No hay equipos registrados actualmente.', ephemeral: true });
        } else {
            await interaction.reply({ content: `**Equipos inscritos (${equipos.length}):**\n${equipos.map((e, i) => `${i + 1}. ${e}`).join('\n')}`, ephemeral: true });
        }
    }
});

client.once('ready', () => {
    console.log(`Bot conectado como ${client.user.tag}`);
});

client.login(token);
