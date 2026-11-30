using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace edt_api.Migrations
{
    /// <inheritdoc />
    public partial class AddSoftDelete : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Utilisateurs",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Utilisateurs",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Salles",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Salles",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Niveaux",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Niveaux",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Messages",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Messages",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Mentions",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Mentions",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Matieres",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Matieres",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Edts",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Edts",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Disponibilites",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Disponibilites",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "CalendrierAcademiques",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "CalendrierAcademiques",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "AnneeScolaires",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "AnneeScolaires",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Activites",
                type: "datetime(6)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "Activites",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Utilisateurs");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Utilisateurs");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Salles");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Salles");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Niveaux");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Niveaux");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Messages");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Messages");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Mentions");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Mentions");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Matieres");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Matieres");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Edts");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Edts");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Disponibilites");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Disponibilites");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "CalendrierAcademiques");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "CalendrierAcademiques");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "AnneeScolaires");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "AnneeScolaires");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Activites");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "Activites");
        }
    }
}
