const { Client, GatewayIntentBits, PermissionsBitField } = require("discord.js");
require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once("ready", () => {
  console.log(`✅ تم تشغيل البوت بنجاح! Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  if (message.content === "!setup") {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator))
      return message.reply("❌ ما عندك صلاحيات الأدمن.");

    const confirm = await message.reply(
      "⚠️ هل أنت متأكد إنك تبغى تحذف **كل الرومات والرتب** وتبدأ من جديد؟ اكتب `تأكيد` خلال 10 ثواني."
    );

    const filter = (m) => m.author.id === message.author.id && m.content === "تأكيد";
    const collected = await message.channel.awaitMessages({ filter, time: 10000, max: 1 });

    if (!collected.size) return message.reply("❌ انتهى الوقت، تم إلغاء العملية.");

    try {
      // حذف الرومات
      const channels = await message.guild.channels.fetch();
      for (const [id, channel] of channels) {
        await channel.delete().catch(() => {});
      }

      // حذف الرتب (باستثناء everyone@)
      const roles = await message.guild.roles.fetch();
      for (const [id, role] of roles) {
        if (role.name !== "@everyone") await role.delete().catch(() => {});
      }

      // إنشاء كاتيجوري جديدة
      const category = await message.guild.channels.create({
        name: "📜 النظام الجديد",
        type: 4,
      });

      // إنشاء القنوات الجديدة
      await message.guild.channels.create({
        name: "📢│الإعلانات",
        type: 0,
        parent: category.id,
      });
      await message.guild.channels.create({
        name: "💬│الدردشة",
        type: 0,
        parent: category.id,
      });
      await message.guild.channels.create({
        name: "🎙️│الصوت",
        type: 2,
        parent: category.id,
      });

      // إنشاء الرتب الجديدة
      await message.guild.roles.create({
        name: "👑 Owner",
        color: "#ff0000",
        permissions: [PermissionsBitField.Flags.Administrator],
      });

      await message.guild.roles.create({
        name: "🛠️ Staff",
        color: "#00ffea",
      });

      await message.guild.roles.create({
        name: "💬 Members",
        color: "#00ff00",
      });

      message.channel.send("✅ تم حذف الرومات والرتب القديمة وإنشاء النظام الجديد بنجاح!");
    } catch (err) {
      console.error(err);
      message.channel.send("❌ حدث خطأ أثناء العملية.");
    }
  }
});

client.login(process.env.TOKEN);
