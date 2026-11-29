/*
 * family05.c - Chuong trinh Collatz (Day so 3n+1)
 * Tac gia: Tuong (family05)
 *
 * Mo ta:
 *   - Doc mot so nguyen duong n tu ban phim (stdin).
 *   - Lap theo quy tac Collatz cho den khi n = 1:
 *       n chan -> n = n / 2
 *       n le   -> n = 3*n + 1
 *   - Dem so buoc da thuc hien va in ket qua.
 *
 * Mien gia tri hop le cong bo:
 *   1 <= n <= 1,000,000,000 (10^9)
 *
 * An toan:
 *   - Kiem tra tran so (overflow) truoc khi tinh 3*n + 1.
 *   - Gioi han so vong lap toi da (MAX_STEPS) vi day Collatz
 *     CHUA duoc chung minh la luon hoi tu voi moi so nguyen duong
 *     (day la gia thuyet toan hoc chua co loi giai tong quat).
 */

#include <stdio.h>
#include <limits.h>

#define N_MAX_INPUT 1000000000L  /* gioi han dau vao cong bo: 10^9 */
#define MAX_STEPS 100000          /* gioi han so buoc lap toi da */

int main(void) {
    long long n;

    printf("=== CHUONG TRINH COLLATZ (family05) ===\n");
    printf("Nhap mot so nguyen duong n (1 <= n <= %ld): ", N_MAX_INPUT);

    if (scanf("%lld", &n) != 1) {
        fprintf(stderr, "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n");
        return 1;
    }

    if (n <= 0) {
        fprintf(stderr, "LOI: n phai la so nguyen duong (n > 0). Gia tri nhan duoc: %lld\n", n);
        return 1;
    }

    if (n > N_MAX_INPUT) {
        fprintf(stderr, "LOI: n vuot qua gioi han cho phep (toi da %ld).\n", N_MAX_INPUT);
        return 1;
    }

    long long steps = 0;
    long long current = n;

    printf("Bat dau day Collatz tu n = %lld\n", n);

    while (current != 1) {
        if (steps >= MAX_STEPS) {
            fprintf(stderr, "CANH BAO: Vuot qua gioi han %d buoc lap. Dung tinh toan.\n", MAX_STEPS);
            fprintf(stderr, "Day Collatz voi n = %lld chua hoi tu trong gioi han cho phep.\n", n);
            return 2;
        }

        if (current % 2 == 0) {
            /* nhanh chan */
            current = current / 2;
        } else {
            /* nhanh le: kiem tra tran truoc khi tinh 3*n + 1 */
            if (current > (LLONG_MAX - 1) / 3) {
                fprintf(stderr, "LOI: Phat hien nguy co tran so khi tinh 3*n+1 tai buoc %lld.\n", steps);
                return 3;
            }
            current = 3 * current + 1;
        }

        steps = steps + 1;
    }

    printf("KET QUA: Day Collatz tu n = %lld da ve 1 sau %lld buoc.\n", n, steps);
    printf("CHUONG TRINH KET THUC THANH CONG.\n");

    return 0;
}
