let fields = foundry.data.fields;

export class DamageModel extends foundry.abstract.DataModel
{
    static LOCALIZATION_PREFIXES = ["WH.Components.damage"];

    //#region Data Schema

    static defineSchema()
    {
        let schema = {};

        const proficiencyChoices = {
            0: "PROFICIENCY.NONE",
            1: "PROFICIENCY.SINGLE",
            2: "PROFICIENCY.DOUBLE"
        };

        // Damage

        schema.enabled = new fields.BooleanField({
            initial: false
        });

        schema.attribute = new fields.StringField({
            initial: "strength"
        });

        schema.base = new fields.NumberField({
            initial: 0,
            nullable: false
        });

        schema.bonus = new fields.NumberField({
            initial: 0,
            nullable: false
        });

        schema.dice = new fields.StringField();

        schema.proficiency = new fields.NumberField({
            initial: 0,
            choices: proficiencyChoices
        });

        // Extra Damage

        schema.ed = new fields.SchemaField({
            base: new fields.NumberField({
                initial: 0,
                nullable: false
            }),

            bonus: new fields.NumberField({
                initial: 0,
                nullable: false
            }),

            dice: new fields.StringField(),

            proficiency: new fields.NumberField({
                initial: 0,
                choices: proficiencyChoices
            })
        });

        // Armour Penetration

        schema.ap = new fields.SchemaField({
            base: new fields.NumberField({
                initial: 0,
                nullable: false
            }),

            bonus: new fields.NumberField({
                initial: 0,
                nullable: false
            }),

            dice: new fields.StringField(),

            proficiency: new fields.NumberField({
                initial: 0,
                choices: proficiencyChoices
            })
        });

        // Other Damage

        schema.otherDamage = new fields.SchemaField({
            mortal: new fields.StringField({
                initial: "0"
            }),

            wounds: new fields.StringField({
                initial: "0"
            }),

            shock: new fields.StringField({
                initial: "0"
            })
        });

        return schema;
    }

    //#endregion


    //#region Damage Calculations

    getTotal(
        type = "damage",
        proficiency = this.parent?.parent?.actor?.proficiency ?? 0
    )
    {
        const data = type === "damage" ? this : this[type];

        return Number(data.base ?? 0)
            + Number(data.bonus ?? 0)
            + Number(data.proficiency ?? 0)
            * Number(proficiency ?? 0);
    }

    get damageTotal()
    {
        return this.getTotal("damage");
    }

    get edTotal()
    {
        return this.getTotal("ed");
    }

    get apTotal()
    {
        return this.getTotal("ap");
    }

    //#endregion


    //#region Attack Damage Calculation

    getAttackTotal(
        actor = this.parent?.parent?.actor,
        melee = this.parent?.parent?.type === "weapon"
            && this.parent?.isMelee
    )
    {
        const meleeAttribute = melee && this.attribute
            ? Number(actor?.system.attributes?.[this.attribute]?.total ?? 0)
            : 0;

        return this.getTotal(
            "damage",
            actor?.proficiency ?? 0
        ) + meleeAttribute;
    }

    //#endregion


    //#region Damage Formatting

    _formatDamage(type, total = this.getTotal(type))
    {
        const data = type === "damage" ? this : this[type];

        if (data.dice)
        {
            return total
                ? `${total} + ${data.dice}`
                : data.dice;
        }

        return total;
    }

    get formatted()
    {
        return this._formatDamage(
            "damage",
            this.getAttackTotal()
        );
    }

    get ED()
    {
        return String(this._formatDamage("ed"));
    }

    get AP()
    {
        return String(this._formatDamage("ap"));
    }

    //#endregion
}