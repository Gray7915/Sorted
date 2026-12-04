using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace api.Migrations
{
    /// <inheritdoc />
    public partial class AddMatters : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddUniqueConstraint(
                name: "AK_Clients_FirmId_Id",
                table: "Clients",
                columns: new[] { "FirmId", "Id" });

            migrationBuilder.CreateTable(
                name: "Matter",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    FirmId = table.Column<Guid>(type: "uuid", nullable: false),
                    MatterReference = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    IsArchived = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Matter", x => x.Id);
                    table.UniqueConstraint("AK_Matter_FirmId_Id", x => new { x.FirmId, x.Id });
                    table.ForeignKey(
                        name: "FK_Matter_Firms_FirmId",
                        column: x => x.FirmId,
                        principalTable: "Firms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "ClientToMatter",
                columns: table => new
                {
                    MatterId = table.Column<Guid>(type: "uuid", nullable: false),
                    ClientId = table.Column<Guid>(type: "uuid", nullable: false),
                    FirmId = table.Column<Guid>(type: "uuid", nullable: false),
                    IsPrimary = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientToMatter", x => new { x.MatterId, x.ClientId });
                    table.ForeignKey(
                        name: "FK_ClientToMatter_Clients_FirmId_ClientId",
                        columns: x => new { x.FirmId, x.ClientId },
                        principalTable: "Clients",
                        principalColumns: new[] { "FirmId", "Id" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ClientToMatter_Firms_FirmId",
                        column: x => x.FirmId,
                        principalTable: "Firms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ClientToMatter_Matter_FirmId_MatterId",
                        columns: x => new { x.FirmId, x.MatterId },
                        principalTable: "Matter",
                        principalColumns: new[] { "FirmId", "Id" },
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "UserToMatter",
                columns: table => new
                {
                    MatterId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    FirmId = table.Column<Guid>(type: "uuid", nullable: false),
                    AssignedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserToMatter", x => new { x.MatterId, x.UserId });
                    table.ForeignKey(
                        name: "FK_UserToMatter_Firms_FirmId",
                        column: x => x.FirmId,
                        principalTable: "Firms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_UserToMatter_Matter_FirmId_MatterId",
                        columns: x => new { x.FirmId, x.MatterId },
                        principalTable: "Matter",
                        principalColumns: new[] { "FirmId", "Id" },
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_UserToMatter_Users_FirmId_UserId",
                        columns: x => new { x.FirmId, x.UserId },
                        principalTable: "Users",
                        principalColumns: new[] { "FirmId", "Id" },
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ClientToMatter_FirmId_ClientId",
                table: "ClientToMatter",
                columns: new[] { "FirmId", "ClientId" });

            migrationBuilder.CreateIndex(
                name: "IX_ClientToMatter_FirmId_MatterId",
                table: "ClientToMatter",
                columns: new[] { "FirmId", "MatterId" });

            migrationBuilder.CreateIndex(
                name: "IX_ClientToMatter_MatterId",
                table: "ClientToMatter",
                column: "MatterId",
                unique: true,
                filter: "\"IsPrimary\"");

            migrationBuilder.CreateIndex(
                name: "IX_Matter_FirmId_MatterReference",
                table: "Matter",
                columns: new[] { "FirmId", "MatterReference" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserToMatter_FirmId_MatterId",
                table: "UserToMatter",
                columns: new[] { "FirmId", "MatterId" });

            migrationBuilder.CreateIndex(
                name: "IX_UserToMatter_FirmId_UserId",
                table: "UserToMatter",
                columns: new[] { "FirmId", "UserId" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ClientToMatter");

            migrationBuilder.DropTable(
                name: "UserToMatter");

            migrationBuilder.DropTable(
                name: "Matter");

            migrationBuilder.DropUniqueConstraint(
                name: "AK_Clients_FirmId_Id",
                table: "Clients");
        }
    }
}
