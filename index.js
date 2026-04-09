const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const express = require('express');

// ===== Express (keep bot alive) =====
const app = express();

app.get('/', (req, res) => {
  res.send('Bot is alive');
});

app.listen(3000, () => {
  console.log('Server is running');
});

// ===== Discord Bot =====
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

// ===== STORAGE =====
const welcomeMessages = {};
const goodbyeMessages = {};

// When bot is ready
client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// Helper function to convert time
function parseTime(time) {
  const match = time.match(/^(\d+)(s|m|h|d)$/);
  if (!match) return null;

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case 's': return value * 1000;
    case 'm': return value * 60 * 1000;
    case 'h': return value * 60 * 60 * 1000;
    case 'd': return value * 24 * 60 * 60 * 1000;
    default: return null;
  }
}

// ===== MEMBER JOIN (WELCOME EMBED) =====
client.on('guildMemberAdd', member => {
  const channel = member.guild.systemChannel;
  if (!channel) return;

  const message = welcomeMessages[member.guild.id];
  if (!message) return;

  const embed = new EmbedBuilder()
    .setTitle('👋 Welcome!')
    .setDescription(message.replace('{user}', `<@${member.id}>`))
    .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
    .setColor(0x00ff99)
    .setFooter({ text: `Member count: ${member.guild.memberCount}` });

  channel.send({ embeds: [embed] });
});

// ===== MEMBER LEAVE (GOODBYE EMBED) =====
client.on('guildMemberRemove', member => {
  const channel = member.guild.systemChannel;
  if (!channel) return;

  const message = goodbyeMessages[member.guild.id];
  if (!message) return;

  const embed = new EmbedBuilder()
    .setTitle('👋 Goodbye!')
    .setDescription(message.replace('{user}', `${member.user.tag}`))
    .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
    .setColor(0xff0000)
    .setFooter({ text: `Member count: ${member.guild.memberCount}` });

  channel.send({ embeds: [embed] });
});

// Message commands
client.on('messageCreate', message => {
  if (message.author.bot) return;

  // Ping
  if (message.content === '.ping') {
    message.reply('Pong! 🏓nga stfu');
  }

  // Custom command
  if (message.content === '.miraan is tuff') {
    message.reply('ikr join sd owners');
  }

  // ===== WELCOME SET =====
  if (message.content.startsWith('.welcome')) {
    if (!message.member.permissions.has('ManageGuild')) {
      return message.reply("You don't have permission to set welcome messages.");
    }

    const args = message.content.split(' ').slice(1);

    if (args.length === 0) {
      return message.reply('Please set a welcome message.\nExample: .welcome Welcome {user} to the server!');
    }

    const msg = args.join(' ');
    welcomeMessages[message.guild.id] = msg;

    message.reply(`✅ Welcome message set:\n${msg}`);
  }

  // ===== GOODBYE SET =====
  if (message.content.startsWith('.goodbye')) {
    if (!message.member.permissions.has('ManageGuild')) {
      return message.reply("You don't have permission to set goodbye messages.");
    }

    const args = message.content.split(' ').slice(1);

    if (args.length === 0) {
      return message.reply('Please set a goodbye message.\nExample: .goodbye Goodbye {user}!');
    }

    const msg = args.join(' ');
    goodbyeMessages[message.guild.id] = msg;

    message.reply(`✅ Goodbye message set:\n${msg}`);
  }

  // ===== KICK =====
  if (message.content.startsWith('.kick')) {
    if (!message.member.permissions.has('KickMembers')) {
      return message.reply("You don't have permission to kick members.");
    }

    const member = message.mentions.members.first();
    if (!member) {
      return message.reply('Please mention a user. Example: .kick @user');
    }

    member.kick()
      .then(() => message.reply(`Kicked ${member.user.tag}`))
      .catch(() => message.reply('I cannot kick this user.'));
  }

  // ===== BAN =====
  if (message.content.startsWith('.ban')) {
    if (!message.member.permissions.has('BanMembers')) {
      return message.reply("You don't have permission to ban members.");
    }

    const member = message.mentions.members.first();
    if (!member) {
      return message.reply('Please mention a user. Example: .ban @user');
    }

    member.ban()
      .then(() => message.reply(`Banned ${member.user.tag}`))
      .catch(() => message.reply('I cannot ban this user.'));
  }

  // ===== UNBAN (.unban userID) =====
  if (message.content.startsWith('.unban')) {
    if (!message.member.permissions.has('BanMembers')) {
      return message.reply("You don't have permission to unban members.");
    }

    const args = message.content.split(' ');
    const userId = args[1];

    if (!userId) {
      return message.reply('Usage: .unban <userID>');
    }

    message.guild.bans.fetch(userId)
      .then(() => message.guild.members.unban(userId))
      .then(() => message.reply(`Unbanned user with ID ${userId}`))
      .catch(() => message.reply('I cannot unban this user.'));
  }

  // ===== TIMEOUT =====
  if (message.content.startsWith('.to')) {
    if (!message.member.permissions.has('ModerateMembers')) {
      return message.reply("You don't have permission to timeout members.");
    }

    const args = message.content.split(' ');
    const member = message.mentions.members.first();
    const timeArg = args[2];

    if (!member) {
      return message.reply('Usage: .to @user 10m');
    }

    if (!timeArg) {
      return message.reply('Please provide a time (e.g. 10m, 1h, 2d).');
    }

    const duration = parseTime(timeArg);

    if (!duration) {
      return message.reply('Invalid time format. Use s, m, h, d (e.g. 10m).');
    }

    member.timeout(duration, 'Timeout by command')
      .then(() => message.reply(`Timed out ${member.user.tag} for ${timeArg} ⏳`))
      .catch(() => message.reply('I cannot timeout this user.'));
  }

  // ===== ROLE =====
  if (message.content.startsWith('.role')) {
    if (!message.member.permissions.has('ManageRoles')) {
      return message.reply("You don't have permission to manage roles.");
    }

    const member = message.mentions.members.first();
    const role = message.mentions.roles.first();

    if (!member || !role) {
      return message.reply('Usage: .role @user @role');
    }

    if (role.position >= message.guild.members.me.roles.highest.position) {
      return message.reply('My role must be higher than the role I assign.');
    }

    if (role.position >= message.member.roles.highest.position) {
      return message.reply('You cannot assign a role higher than your highest role.');
    }

    member.roles.add(role)
      .then(() => message.reply(`Added role ${role.name} to ${member.user.tag}`))
      .catch(() => message.reply('I cannot assign this role.'));
  }
});

// Login
client.login(proces.env.MTQ5MTEwOTE3ODAyMDk4NzA1Mg.GAA4Xi.pRoxmr-2kDtC4ORnlc226MpmwgIFaSJReo9e8Q);