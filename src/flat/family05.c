/*
 * family05.c - Chuong trinh Collatz (Day so 3n+1)
 * Tac gia: Tuong (family05)
 *
 * Mo ta:
 *   - Doc mot dong tu ban phim (stdin) bang fgets, doi sang so nguyen
 *     bang strtoll. Dong nhap phai la mot so nguyen thap phan duy nhat
 *     (cho phep khoang trang o dau va o cuoi); "1.5" hay "6abc" bi tu choi.
 *   - Lap theo quy tac Collatz cho den khi n = 1:
 *       n chan -> n = n / 2
 *       n le   -> n = 3*n + 1
 *   - Dem so buoc da thuc hien va in ket qua.
 *
 * Mien gia tri hop le cong bo:
 *   1 <= n <= 1,000,000,000 (10^9)
 *
 * An toan:
 *   - Kiem tra dong nhap bi cat (qua dai so voi bo dem).
 *   - Kiem tra tran so (overflow) truoc khi tinh 3*n + 1.
 *   - Gioi han so vong lap toi da (MAX_STEPS) vi day Collatz
 *     CHUA duoc chung minh la luon hoi tu voi moi so nguyen duong
 *     (day la gia thuyet toan hoc chua co loi giai tong quat).
 */

#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <ctype.h>
#include <string.h>
#include <limits.h>

#define N_MAX_INPUT 1000000000L  /* gioi han dau vao cong bo: 10^9 */
#define MAX_STEPS 100000          /* gioi han so buoc lap toi da */
#define BUF_SIZE 256              /* kich thuoc bo dem doc mot dong */

int main(void) {
    char buf[BUF_SIZE];
    char *end;
    long long n;

    printf("=== CHUONG TRINH COLLATZ (family05) ===\n");
    printf("Nhap mot so nguyen duong n (1 <= n <= %ld): ", N_MAX_INPUT);

    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        fprintf(stderr, "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n");
        return 1;
    }

    /* Dong bi cat: bo dem day ma khong gap ky tu xuong dong */
    if (strchr(buf, '\n') == NULL && strlen(buf) == sizeof(buf) - 1) {
        fprintf(stderr, "LOI: Dong nhap qua dai.\n");
        return 1;
    }

    errno = 0;
    n = strtoll(buf, &end, 10);

    if (end == buf) {
        /* khong doc duoc chu so nao */
        fprintf(stderr, "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n");
        return 1;
    }

    if (errno == ERANGE) {
        fprintf(stderr, "LOI: So nhap vao nam ngoai pham vi so nguyen 64 bit.\n");
        return 1;
    }

    /* bo qua khoang trang sau so; con ky tu khac thi bao loi */
    while (*end != '\0' && isspace((unsigned char)*end)) {
        end++;
    }
    if (*end != '\0') {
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

    volatile unsigned state = 10;
    while (state != 90) {
        switch (state) {
        case 10: state = current == 1 ? 90 : 20; break;
        case 20:
            if (steps >= MAX_STEPS) {
                fprintf(stderr, "CANH BAO: Vuot qua gioi han %d buoc lap. Dung tinh toan.\n", MAX_STEPS);
                fprintf(stderr, "Day Collatz voi n = %lld chua hoi tu trong gioi han cho phep.\n", n);
                return 2;
            }
            state = current % 2 == 0 ? 30 : 40;
            break;
        case 30: current = current / 2; state = 60; break;
        case 40:
            if (current > (LLONG_MAX - 1) / 3) {
                fprintf(stderr, "LOI: Phat hien nguy co tran so khi tinh 3*n+1 tai buoc %lld.\n", steps);
                return 3;
            }
            state = 50;
            break;
        case 50: current = 3 * current + 1; state = 60; break;
        case 60: steps++; state = 10; break;
        default: return 3;
        }
    }

    printf("KET QUA: Day Collatz tu n = %lld da ve 1 sau %lld buoc.\n", n, steps);
    printf("CHUONG TRINH KET THUC THANH CONG.\n");

    return 0;
}