import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { customSession } from "better-auth/plugins";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import * as schema from "@/db/schema";
import { usersTable, usersToClinicsTable } from "@/db/schema";

const FIVE_MINUTES = 5 * 60;

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    // NÃO usar usePlural: os modelName abaixo já são "usersTable"/"sessionsTable"/etc.
    // (as chaves reais exportadas em src/db/schema). Com usePlural o better-auth
    // pluralizava para "usersTables" e não achava o modelo → 500 em TODO sign-in.
    schema,
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Todo novo usuário entra no plano gratuito com 7 dias de teste.
        // Após o período, sem plano pago, as rotas ficam restritas (mustHavePlan).
        before: async (user) => {
          const TRIAL_DAYS = 7;
          return {
            data: {
              ...user,
              isDemoUser: true,
              demoTrialEndsAt: new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000),
            },
          };
        },
        // Notifica por e-mail quando uma nova conta é criada.
        after: async (user) => {
          try {
            const { sendEmail, emails } = await import("@/lib/email");
            if (user?.email) await sendEmail({ to: user.email, ...emails.welcome(user.name ?? undefined) });
          } catch {}
        },
      },
    },
  },
  plugins: [
    customSession(async ({ user, session }) => {
      // Sequencial (não Promise.all) para não disputar conexões no pooler durante o sign-in.
      const userData = await db.query.usersTable.findFirst({
        where: eq(usersTable.id, user.id),
      });
      const clinics = await db.query.usersToClinicsTable.findMany({
        where: eq(usersToClinicsTable.userId, user.id),
        with: {
          clinic: true,
          user: true,
        },
      });
      // TODO: Ao adaptar para o usuário ter múltiplas clínicas, deve-se mudar esse código
      const clinic = clinics?.[0];
      return {
        user: {
          ...user,
          plan: userData?.plan,
          isDemoUser: userData?.isDemoUser || false,
          demoTrialEndsAt: userData?.demoTrialEndsAt,
          clinic: clinic?.clinicId
            ? {
                id: clinic?.clinicId,
                name: clinic?.clinic?.name,
              }
            : undefined,
        },
        session,
      };
    }),
  ],
  user: {
    modelName: "usersTable",
    additionalFields: {
      stripeCustomerId: {
        type: "string",
        fieldName: "stripeCustomerId",
        required: false,
      },
      stripeSubscriptionId: {
        type: "string",
        fieldName: "stripeSubscriptionId",
        required: false,
      },
      plan: {
        type: "string",
        fieldName: "plan",
        required: false,
      },
      isDemoUser: {
        type: "boolean",
        fieldName: "isDemoUser",
        required: false,
      },
      demoTrialEndsAt: {
        type: "date",
        fieldName: "demoTrialEndsAt",
        required: false,
      },
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: FIVE_MINUTES,
    },
    modelName: "sessionsTable",
  },
  account: {
    modelName: "accountsTable",
  },
  verification: {
    modelName: "verificationsTable",
  },
  emailAndPassword: {
    enabled: true,
  },
});
