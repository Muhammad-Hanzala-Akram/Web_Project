using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace Webproject.Models.Entities;

public partial class ArenaArcadeContext : DbContext
{
    public ArenaArcadeContext()
    {
    }

    public ArenaArcadeContext(DbContextOptions<ArenaArcadeContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Game> Games { get; set; }

    public virtual DbSet<GameSession> GameSessions { get; set; }

    public virtual DbSet<MatchResult> MatchResults { get; set; }

    public virtual DbSet<User> Users { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        => optionsBuilder.UseSqlServer("Name=ConnectionStrings:DefaultConnection");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Game>(entity =>
        {
            entity.HasKey(e => e.GameId).HasName("PK__Games__2AB897FD7904E6FB");

            entity.HasIndex(e => e.GameCode, "UQ__Games__18C8460C02E2FCAB").IsUnique();

            entity.Property(e => e.GameCode).HasMaxLength(30);
            entity.Property(e => e.GameTitle).HasMaxLength(60);
        });

        modelBuilder.Entity<GameSession>(entity =>
        {
            entity.HasKey(e => e.SessionId).HasName("PK__GameSess__C9F492905C5F594F");

            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(getdate())");

            entity.HasOne(d => d.Game).WithMany(p => p.GameSessions)
                .HasForeignKey(d => d.GameId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__GameSessi__GameI__44FF419A");

            entity.HasOne(d => d.User).WithMany(p => p.GameSessions)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__GameSessi__UserI__440B1D61");
        });

        modelBuilder.Entity<MatchResult>(entity =>
        {
            entity.HasKey(e => e.MatchId).HasName("PK__MatchRes__4218C8179F0EBB74");

            entity.Property(e => e.Outcome).HasMaxLength(15);
            entity.Property(e => e.PlayedAt).HasDefaultValueSql("(getdate())");

            entity.HasOne(d => d.Game).WithMany(p => p.MatchResults)
                .HasForeignKey(d => d.GameId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__MatchResu__GameI__403A8C7D");

            entity.HasOne(d => d.User).WithMany(p => p.MatchResults)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__MatchResu__UserI__3F466844");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.UserId).HasName("PK__Users__1788CC4CAC8ADAB7");

            entity.HasIndex(e => e.Username, "UQ__Users__536C85E4DA99B6BA").IsUnique();

            entity.HasIndex(e => e.Email, "UQ__Users__A9D10534A93661B5").IsUnique();

            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(getdate())");
            entity.Property(e => e.Email).HasMaxLength(100);
            entity.Property(e => e.PasswordHash).HasMaxLength(255);
            entity.Property(e => e.Username).HasMaxLength(50);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
